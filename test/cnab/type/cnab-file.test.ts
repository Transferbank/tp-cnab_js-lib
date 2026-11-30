import { describe, it, expect } from '@jest/globals'
import * as fs from 'fs'
import * as path from 'path'
import { CnabBoleto } from '@cnab/type/cnab'
import { CnabFile } from '@cnab/type/cnab-file'
import { CnabInvalidFileException } from '@cnab/exception/cnab-exception'
import { CnabInvalidLineSizeError, CnabInvalidRecordTypeError } from '@cnab/type/cnab-validation-error'
import { CnabField, CnabFieldClass } from '@cnab/type/cnab-field'
import { CnabFieldType } from '@cnab/type/cnab-field-type'
import { CnabValidationResult } from '@cnab/type/cnab-validation-result'
import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { Cnab240LineTypeChecker, Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'
import { CNAB_EMAIL_FIELDS } from '@cnab/bank/cnab-email-fields'
import { CNAB_TELEFONE_FIELDS } from '@cnab/bank/cnab-telefone-fields'
import { CNAB_IDENTIFICATION_FIELDS, CNAB_SEU_NUMERO_FIELDS } from '@cnab/bank/cnab-identification-fields'
import { CNAB_PARCELA_FIELDS } from '@cnab/bank/cnab-parcela-fields'
import { CNAB_DATA_DE_JUROS_FIELDS } from '@cnab/bank/cnab-juros-fields'
import { CNAB_DATA_DE_MULTA_FIELDS } from '@cnab/bank/cnab-multa-fields'
import { CNAB_DESCONTOS_2_E_3_FIELDS } from '@cnab/bank/cnab-desconto-fields'
import { getTipoDeMulta } from '@cnab/bank/cnab-tipo-de-multa-tables'
import { CnabTipoDeMulta } from '@cnab/type/cnab-tipo-de-multa'
import { getTipoDeDesconto } from '@cnab/bank/cnab-tipo-de-desconto-tables'
import { CnabTipoDeDesconto } from '@cnab/type/cnab-tipo-de-desconto'
import { getEspecieDoTitulo } from '@cnab/bank/cnab-especie-do-titulo-tables'
import { CnabEspecieDoTitulo } from '@cnab/type/cnab-especie-do-titulo'
import { readExampleLines, replaceLineRange, resPath } from '@test/test-utils'

function openExample(examplePath: string): CnabFile {
  const fullPath = path.join(resPath(), examplePath)
  const rawLines = readExampleLines(fullPath)
  return CnabFile.fromLines(rawLines)
}

class NossoNumeroExtraField extends CnabField<string> {
  static readonly fieldType = CnabFieldType.BOLETO
  readonly fieldKey = 'campo_extra'
  readonly range: [number, number] = [63, 70]

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isDetalhe(this.rawLine) || Cnab240LineTypeChecker.isSegmentoP(this.rawLine)
  }

  protected performValidation(): CnabValidationResult {
    return { isValid: true, errors: [] }
  }

  protected parseValue(rawValue: string): string {
    return rawValue
  }
}

class ItauCnab400NossoNumeroExtraField extends NossoNumeroExtraField {
  static readonly bank = CnabBank.ITAU
  static readonly format = CnabFormat.CNAB400
}

class BradescoCnab400NossoNumeroExtraField extends NossoNumeroExtraField {
  static readonly bank = CnabBank.BRADESCO
  static readonly format = CnabFormat.CNAB400
  readonly range: [number, number] = [71, 81]
}

function createFileFromPath(filePath: string): File {
  const buffer = fs.readFileSync(filePath)
  const blob = new Blob([buffer])
  return new File([blob], path.basename(filePath))
}

describe('cnab-file', (): void => {
  it.each([
    ['bradesco/cnab240/bradesco_cnab_240.txt', 'bradesco', '240', 17, 3],
    ['bradesco/cnab400/bradesco_cnab_400.txt', 'bradesco', '400', 76, 37]
  ])(
    'given document file when opening then detects bank, format, lines and boleto count',
    async (
      examplePath: string,
      expectedBank: string,
      expectedFormat: string,
      expectedLineCount: number,
      expectedBoletoCount: number
    ): Promise<void> => {
      // Given
      const fullPath = path.join(resPath(), examplePath)
      const file = createFileFromPath(fullPath)

      // When
      const cnabFile = await CnabFile.open(file)

      // Then
      expect(cnabFile.bank).toBe(expectedBank)
      expect(cnabFile.format).toBe(expectedFormat)
      expect(cnabFile.rawLines.length).toBe(expectedLineCount)
      expect(cnabFile.boletoCount).toBe(expectedBoletoCount)
      expect(cnabFile.schema).not.toBeNull()
    }
  )

  it.each([
    ['bradesco/cnab240/bradesco_cnab_240.txt'],
    ['itau/cnab400/ITAU_cnab_400.REM']
  ])(
    'given valid document file when validating with feedback then reports no errors',
    async (examplePath: string): Promise<void> => {
      // Given
      const fullPath = path.join(resPath(), examplePath)
      const file = createFileFromPath(fullPath)
      const cnabFile = await CnabFile.open(file)

      // When
      const result = cnabFile.validate(true)

      // Then
      expect(result.isValid).toBe(true)
      expect(result.errors).toEqual([])
    }
  )

  it.each([
    ['bradesco/cnab240/bradesco_cnab_240.txt', 5, 240],
    ['itau/cnab400/ITAU_cnab_400.REM', 640, 400]
  ])(
    'given document file with truncated line when validating then reports line size error',
    (examplePath: string, truncatedLineNumber: number, expectedSize: number): void => {
      // Given
      const truncatedSize = 5
      const fullPath = path.join(resPath(), examplePath)
      const rawLines = readExampleLines(fullPath)
      rawLines[truncatedLineNumber] = rawLines[truncatedLineNumber].substring(0, truncatedSize)

      const cnabFile = CnabFile.fromLines(rawLines)
      const expectedErrors = [
        new CnabInvalidLineSizeError({
          lineNumber: truncatedLineNumber,
          expectedSize,
          actualSize: truncatedSize
        })
      ]

      // When
      const result = cnabFile.validate(true)

      // Then
      expect(result.isValid).toBe(false)
      expect(result.errors).toEqual(expectedErrors)
    }
  )

  it.each([
    ['banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt', 3],
    ['bradesco/cnab240/bradesco_cnab_240.txt', 3],
    ['bradesco/cnab400/bradesco_cnab_400.txt', 37],
    ['caixa/cnab240/caixa_cnab_240.txt', 3],
    ['itau/cnab240/itau_cnab_240.txt', 4],
    ['itau/cnab400/ITAU_cnab_400.REM', 319],
    ['santander/cnab240/santander_cnab_240.txt', 3],
    ['sicoob/cnab240/sicoob_cnab_240.txt', 3],
    ['sicredi/cnab240/sicredi_cnab_240.txt', 3]
  ])(
    'given valid document file from any bank when opening and validating then reports the right boleto count and no errors',
    (examplePath: string, expectedBoletoCount: number): void => {
      // Given
      const cnabFile = openExample(examplePath)

      // When
      const result = cnabFile.validate(true)

      // Then
      expect(cnabFile.boletoCount).toBe(expectedBoletoCount)
      expect(result.isValid).toBe(true)
      expect(result.errors).toEqual([])
    }
  )

  it('given valid cnab240 document file when reading then extracts every boleto field', (): void => {
    // Given
    const cnabFile = openExample('itau/cnab240/itau_cnab_240.txt')
    const expectedBoletos = [
      new CnabBoleto({
        fields: {
          nome_do_sacado: 'JOAO EXEMPLO SILVA',
          data_de_vencimento: new Date(2026, 11, 15),
          valor_do_titulo: 10000,
          documento_do_sacado: '11122233396',
          endereco_do_sacado: 'RUA EXEMPLO, 100',
          bairro_do_sacado: 'CENTRO',
          cep_do_sacado: '01234567',
          cidade_do_sacado: 'SAO PAULO',
          uf_do_sacado: 'SP',
          nosso_numero: '109000000010',
          especie_do_titulo: '01',
          juros: 0.09
        }
      }),
      new CnabBoleto({
        fields: {
          nome_do_sacado: 'COMERCIAL EXEMPLO LTDA',
          data_de_vencimento: new Date(2026, 11, 20),
          valor_do_titulo: 25000,
          documento_do_sacado: '11122233300063',
          endereco_do_sacado: 'RUA EXEMPLO, 100',
          bairro_do_sacado: 'CENTRO',
          cep_do_sacado: '01234567',
          cidade_do_sacado: 'SAO PAULO',
          uf_do_sacado: 'SP',
          nosso_numero: '109000000020',
          especie_do_titulo: '01',
          juros: 0.19,
          codigo_de_multa: '2',
          multa: 3
        }
      }),
      new CnabBoleto({
        fields: {
          nome_do_sacado: 'INDUSTRIA EXEMPLO SA',
          data_de_vencimento: new Date(2026, 11, 22),
          valor_do_titulo: 50000,
          documento_do_sacado: '44455566600024',
          endereco_do_sacado: 'RUA EXEMPLO, 100',
          bairro_do_sacado: 'CENTRO',
          cep_do_sacado: '01234567',
          cidade_do_sacado: 'CAMPINAS',
          uf_do_sacado: 'SP',
          nosso_numero: '109000000030',
          especie_do_titulo: '01'
        }
      }),
      new CnabBoleto({
        fields: {
          nome_do_sacado: 'MARIA EXEMPLO SILVA',
          data_de_vencimento: new Date(2026, 11, 31),
          valor_do_titulo: 7500,
          documento_do_sacado: '44455566619',
          endereco_do_sacado: 'RUA EXEMPLO, 100',
          bairro_do_sacado: 'CENTRO',
          cep_do_sacado: '01234567',
          cidade_do_sacado: 'CAMPINAS',
          uf_do_sacado: 'SP',
          nosso_numero: '109000000040',
          especie_do_titulo: '01',
          codigo_de_multa: '2',
          multa: 3
        }
      })
    ]

    // When
    const cnab = cnabFile.read()

    // Then
    expect(cnab.boletos).toEqual(expectedBoletos)
  })

  it('given valid cnab400 document file when reading then extracts every boleto field', (): void => {
    // Given
    const cnabFile = openExample('itau/cnab400/ITAU_cnab_400.REM')
    const expectedFirstBoleto = new CnabBoleto({
      fields: {
        nome_do_sacado: 'JOAO EXEMPLO SILVA - ME',
        data_de_vencimento: new Date(2026, 6, 6),
        valor_do_titulo: 6762.31,
        documento_do_sacado: '30000997300020',
        endereco_do_sacado: 'AV EXEMPLO 100',
        bairro_do_sacado: 'CENTRO',
        cep_do_sacado: '63540000',
        cidade_do_sacado: 'VARZEA ALEGRE',
        uf_do_sacado: 'CE',
        nosso_numero: '10377333',
        especie_do_titulo: '01',
        juros: 6.76,
        codigo_de_multa: '2',
        multa: 2.7,
        data_de_desconto_1: new Date(2026, 6, 6)
      }
    })

    // When
    const cnab = cnabFile.read()

    // Then
    expect(cnab.boletos.length).toBe(cnabFile.boletoCount)
    expect(cnab.boletos[0]).toEqual(expectedFirstBoleto)
  })

  it('given document file with invalid lines when reading then throws with the first validation error', (): void => {
    // Given
    const truncatedSize = 5
    const rawLines = readExampleLines(path.join(resPath(), 'itau/cnab400/ITAU_cnab_400.REM'))
    rawLines[2] = rawLines[2].substring(0, truncatedSize)
    rawLines[4] = rawLines[4].substring(0, truncatedSize)
    const cnabFile = CnabFile.fromLines(rawLines)
    const expectedErrors = [
      new CnabInvalidLineSizeError({ lineNumber: 2, expectedSize: 400, actualSize: truncatedSize })
    ]

    // When
    const read = (): unknown => cnabFile.read()

    // Then
    expect(read).toThrow(CnabInvalidFileException)
    expect(read).toThrow(
      'Arquivo CNAB inválido: 1 erro(s) encontrado(s). ' +
      'Primeiro erro na linha 3: Tamanho de linha inválido: esperado 400, recebido 5'
    )
    try {
      cnabFile.read()
    } catch (error) {
      expect((error as CnabInvalidFileException).errors).toEqual(expectedErrors)
    }
  })

  const cnab240ExamplePaths = [
    'banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt',
    'bradesco/cnab240/bradesco_cnab_240.txt',
    'caixa/cnab240/caixa_cnab_240.txt',
    'itau/cnab240/itau_cnab_240.txt',
    'santander/cnab240/santander_cnab_240.txt',
    'sicoob/cnab240/sicoob_cnab_240.txt',
    'sicredi/cnab240/sicredi_cnab_240.txt'
  ]

  it.each(cnab240ExamplePaths)('given document file %s truncated after a segment Q when validating then rejects the missing file trailer', (examplePath: string): void => {
    // Given
    const lines = readExampleLines(path.join(resPath(), examplePath))
    const segmentoQLines = lines.map((line: string) => Cnab240LineTypeChecker.isSegmentoQ(line))
    const lastSegmentoQIndex = segmentoQLines.lastIndexOf(true)
    const cnabFile = CnabFile.fromLines(lines.slice(0, lastSegmentoQIndex + 1))

    // When
    const result = cnabFile.validate(true)

    // Then
    expect(result).toEqual({
      isValid: false,
      errors: [new CnabInvalidRecordTypeError({ lineNumber: lastSegmentoQIndex, expectedRecordType: '9', actualRecordType: '3' })]
    })
  })

  it.each(cnab240ExamplePaths)('given document file %s with a header that is not a file header when validating then rejects the header', (examplePath: string): void => {
    // Given
    const lines = readExampleLines(path.join(resPath(), examplePath))
    lines[0] = replaceLineRange(lines[0], [8, 8], '1')
    const cnabFile = CnabFile.fromLines(lines)

    // When
    const result = cnabFile.validate(true)

    // Then
    expect(result).toEqual({
      isValid: false,
      errors: [new CnabInvalidRecordTypeError({ lineNumber: 0, expectedRecordType: '0', actualRecordType: '1' })]
    })
  })

  it.each([
    ['itau/cnab240/itau_cnab_240.txt', (line: string): boolean => line[7] !== '3'],
    ['itau/cnab400/ITAU_cnab_400.REM', (line: string): boolean => !line.startsWith('1') && !line.startsWith('2')]
  ])(
    'given document file %s without boleto lines when reading then returns no boletos',
    (examplePath: string, isNotBoletoLine: (line: string) => boolean): void => {
      // Given
      const rawLines = readExampleLines(path.join(resPath(), examplePath)).filter(isNotBoletoLine)
      const cnabFile = CnabFile.fromLines(rawLines)

      // When
      const cnab = cnabFile.read()

      // Then
      expect(cnabFile.boletoCount).toBe(0)
      expect(cnab.boletos).toEqual([])
    }
  )

  it('given caixa cnab240 document file with blank address fields when reading then accepts it and omits those fields', (): void => {
    // No manual da Caixa CNAB240, as notas G032 a G036 descrevem endereço, bairro, CEP, cidade e UF do pagador
    //  como opcionais quando a emissão e a entrega do boleto são feitas pelo beneficiário.
    // Given
    const addressFieldKeys = ['endereco_do_sacado', 'bairro_do_sacado', 'cep_do_sacado', 'cidade_do_sacado', 'uf_do_sacado']
    const rawLines = readExampleLines(path.join(resPath(), 'caixa/cnab240/caixa_cnab_240.txt'))
      .map((line: string) => (line[7] == '3' && line[13] == 'Q' ? replaceLineRange(line, [74, 153], '') : line))
    const cnabFile = CnabFile.fromLines(rawLines)

    // When
    const result = cnabFile.validate(true)
    const cnab = cnabFile.read()

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(cnab.boletos.length).toBe(cnabFile.boletoCount)
    for (const boleto of cnab.boletos) {
      for (const fieldKey of addressFieldKeys) {
        expect(boleto.fields).not.toHaveProperty(fieldKey)
      }
    }
  })

  describe('extra fields filtered by bank and format', (): void => {
    it.each([
      ['an itau cnab400 field', 'itau/cnab400/ITAU_cnab_400.REM', ItauCnab400NossoNumeroExtraField, '10377333'],
      ['an itau cnab400 field', 'bradesco/cnab400/bradesco_cnab_400.txt', ItauCnab400NossoNumeroExtraField, undefined],
      ['an itau cnab400 field', 'itau/cnab240/itau_cnab_240.txt', ItauCnab400NossoNumeroExtraField, undefined],
      ['a field without bank and format', 'bradesco/cnab400/bradesco_cnab_400.txt', NossoNumeroExtraField, '00020240']
    ])('given %s when reading %s then reads it only if the file is in its scope', (_: string, examplePath: string, extraField: CnabFieldClass, expectedNossoNumero: string | undefined): void => {
      // Given
      const cnabFile = openExample(examplePath)

      // When
      const result = cnabFile.validate(true, [extraField])
      const cnab = cnabFile.read([extraField])

      // Then
      expect(result).toEqual({ isValid: true, errors: [] })
      expect(cnab.boletos[0].fields.campo_extra).toBe(expectedNossoNumero)
    })

    it.each([
      ['itau/cnab400/ITAU_cnab_400.REM', [ItauCnab400NossoNumeroExtraField, BradescoCnab400NossoNumeroExtraField], '10377333'],
      ['bradesco/cnab400/bradesco_cnab_400.txt', [BradescoCnab400NossoNumeroExtraField, ItauCnab400NossoNumeroExtraField], '09100010629']
    ])('given extra fields of several banks with the same key, the other bank last, when reading %s then reads only the field of its bank', (examplePath: string, extraFields: CnabFieldClass[], expectedNossoNumero: string): void => {
      // Given
      const cnabFile = openExample(examplePath)

      // When
      const cnab = cnabFile.read(extraFields)

      // Then
      expect(cnab.boletos[0].fields.campo_extra).toBe(expectedNossoNumero)
    })
  })

  describe('CNAB_EMAIL_FIELDS', (): void => {
    it.each([
      ['banco-do-brasil/cnab400/banco_do_brasil_cnab_400.REM', ['contato@variedadesgama.com.br', 'financeiro@variedadesgama.com.br']],
      ['bradesco/cnab240/bradesco_cnab_240.txt', ['financeiro@comercialexemplo.com.br']],
      ['caixa/cnab240/caixa_cnab_240.txt', ['maria.souza@exemplo.com']],
      ['caixa/cnab400/caixa_cnab_400.REM', ['leticia.modelo@exemplo.com']],
      ['itau/cnab400/ITAU_cnab_400.REM', ['compras@materiaisomega.com.br']]
    ])('given document file %s when reading with the e-mail fields then reads only the e-mails of its layout', (examplePath: string, expectedEmail: string[]): void => {
      // Given
      const cnabFile = openExample(examplePath)

      // When
      const result = cnabFile.validate(true, CNAB_EMAIL_FIELDS)
      const boletos = cnabFile.read(CNAB_EMAIL_FIELDS).boletos
      const boletosWithoutExtraFields = cnabFile.read().boletos

      // Then
      expect(result).toEqual({ isValid: true, errors: [] })
      expect(boletos[boletos.length - 1].fields.emails_do_sacado).toEqual(expectedEmail)
      expect(boletosWithoutExtraFields[boletosWithoutExtraFields.length - 1].fields).not.toHaveProperty('emails_do_sacado')
    })
  })

  describe('CNAB_TELEFONE_FIELDS', (): void => {
    it.each([
      ['banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt', '11', '98765432'],
      ['bradesco/cnab240/bradesco_cnab_240.txt', '11', '987654321'],
      ['caixa/cnab240/caixa_cnab_240.txt', '21', '912345678'],
      ['caixa/cnab400/caixa_cnab_400.REM', '31', '998877665']
    ])('given document file %s when reading with the phone fields then reads only the phone of its layout', (examplePath: string, expectedDdd: string, expectedCelular: string): void => {
      // Given
      const cnabFile = openExample(examplePath)

      // When
      const result = cnabFile.validate(true, CNAB_TELEFONE_FIELDS)
      const boletos = cnabFile.read(CNAB_TELEFONE_FIELDS).boletos
      const boletosWithoutExtraFields = cnabFile.read().boletos

      // Then
      expect(result).toEqual({ isValid: true, errors: [] })
      expect(boletos[boletos.length - 1].fields).toMatchObject({ ddd_do_sacado: expectedDdd, celular_do_sacado: expectedCelular })
      expect(boletosWithoutExtraFields[boletosWithoutExtraFields.length - 1].fields).not.toHaveProperty('ddd_do_sacado')
      expect(boletosWithoutExtraFields[boletosWithoutExtraFields.length - 1].fields).not.toHaveProperty('celular_do_sacado')
    })
  })

  describe('banco do brasil cnab240 e-mails from segments S and Y-04', (): void => {
    const readLastBoletoEmails = (rawLines: string[]): unknown => {
      const boletos = CnabFile.fromLines(rawLines).read(CNAB_EMAIL_FIELDS).boletos
      return boletos[boletos.length - 1].fields.emails_do_sacado
    }

    it('given e-mails in both segments when reading then joins them in a single list', (): void => {
      // Given
      const rawLines = readExampleLines(path.join(resPath(), 'banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt'))

      // When
      const emails = readLastBoletoEmails(rawLines)

      // Then
      expect(emails).toEqual(['maria.souza@exemplo.com', 'financeiro@exemplo.com', 'cobranca@exemplo.com'])
    })

    it('given the same e-mail in both segments when reading then keeps it only once', (): void => {
      // Given
      const rawLines = readExampleLines(path.join(resPath(), 'banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt'))
      const segmentoYIndex = rawLines.findIndex((line: string) => line[13] == 'Y')
      rawLines[segmentoYIndex] = replaceLineRange(rawLines[segmentoYIndex], [20, 69], 'financeiro@exemplo.com')

      // When
      const emails = readLastBoletoEmails(rawLines)

      // Then
      expect(emails).toEqual(['maria.souza@exemplo.com', 'financeiro@exemplo.com'])
    })
  })

  it.each([
    'banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt',
    'banco-do-brasil/cnab400/banco_do_brasil_cnab_400.REM',
    'bradesco/cnab240/bradesco_cnab_240.txt',
    'bradesco/cnab400/bradesco_cnab_400.txt',
    'caixa/cnab240/caixa_cnab_240.txt',
    'caixa/cnab400/caixa_cnab_400.REM',
    'itau/cnab240/itau_cnab_240.txt',
    'itau/cnab400/ITAU_cnab_400.REM',
    'santander/cnab240/santander_cnab_240.txt',
    'santander/cnab400/santander_cnab_400.REM',
    'sicoob/cnab240/sicoob_cnab_240.txt',
    'sicoob/cnab400/sicoob_cnab_400.REM',
    'sicredi/cnab240/sicredi_cnab_240.txt',
    'sicredi/cnab400/sicredi_cnab_400.REM'
  ])('given document file %s when reading then every boleto has the nosso número', (examplePath: string): void => {
    // Given
    const cnabFile = openExample(examplePath)

    // When
    const result = cnabFile.validate()
    const boletos = cnabFile.read().boletos

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boletos.length).toBeGreaterThan(0)
    for (const boleto of boletos) {
      expect(boleto.fields).toHaveProperty('nosso_numero')
    }
  })

  it('given banco do brasil cnab400 with record 5 service type 03 when reading the seu número then it replaces the one in record 7', (): void => {
    // Given
    const cnabFile = openExample('banco-do-brasil/cnab400/banco_do_brasil_cnab_400.REM')

    // When
    const boletos = cnabFile.read(CNAB_SEU_NUMERO_FIELDS).boletos

    // Then
    expect(boletos[0].fields.seu_numero).toBe('XX10001-01')
    expect(boletos[boletos.length - 1].fields.seu_numero).toBe('XX100037-02')
  })

  it.each([
    ['banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt', '10001-1/3', '000000000000000010001-1/3', 1, 3],
    ['banco-do-brasil/cnab400/banco_do_brasil_cnab_400.REM', 'XX10001-01', '10.010001.01', 1, undefined],
    ['bradesco/cnab240/bradesco_cnab_240.txt', 'XX10001-01', '10.010001.01', 1, undefined],
    ['bradesco/cnab400/bradesco_cnab_400.txt', 'XX10001-01', '10.010001.01', 1, undefined],
    ['caixa/cnab240/caixa_cnab_240.txt', '10001-1 3', '10001-1 3', 1, 3],
    ['caixa/cnab400/caixa_cnab_400.REM', '10001 1/3', '0000010001', 1, 3],
    ['itau/cnab240/itau_cnab_240.txt', '10001-1/3', '000000000000000010001-1/3', 1, 3],
    ['itau/cnab400/ITAU_cnab_400.REM', '10001-1/3', '000000000000000010001-1/3', 1, 3],
    ['santander/cnab240/santander_cnab_240.txt', '10001-1/3', '000000000000000010001-1/3', 1, 3],
    ['santander/cnab400/santander_cnab_400.REM', 'XX10001-01', '10.010001.01', 1, undefined],
    ['sicoob/cnab240/sicoob_cnab_240.txt', '10001', '10001', undefined, undefined],
    ['sicoob/cnab400/sicoob_cnab_400.REM', '10001', '10001', undefined, undefined],
    ['sicredi/cnab240/sicredi_cnab_240.txt', 'XX:10001/1', '50001', 1, undefined],
    ['sicredi/cnab400/sicredi_cnab_400.REM', '10001-1 3', undefined, 1, 3]
  ])('given document file %s when reading with the identification and parcela fields then reads them from the boleto', (examplePath: string, expectedSeuNumero: string, expectedUsoDaEmpresa: string | undefined, expectedParcela: number | undefined, expectedTotal: number | undefined): void => {
    // Given
    const cnabFile = openExample(examplePath)
    const extraFields = [...CNAB_IDENTIFICATION_FIELDS, ...CNAB_PARCELA_FIELDS]

    // When
    const result = cnabFile.validate(true, extraFields)
    const boleto = cnabFile.read(extraFields).boletos[0]
    const boletoWithoutExtraFields = cnabFile.read().boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.seu_numero).toBe(expectedSeuNumero)
    expect(boleto.fields.uso_da_empresa).toBe(expectedUsoDaEmpresa)
    expect(boleto.fields.parcela).toBe(expectedParcela)
    expect(boleto.fields.total_de_parcelas).toBe(expectedTotal)
    expect(boletoWithoutExtraFields.fields).not.toHaveProperty('parcela')
  })

  it.each([
    ['banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt', '1', new Date(2026, 11, 16), 0.03],
    ['banco-do-brasil/cnab400/banco_do_brasil_cnab_400.REM', undefined, undefined, 3.39],
    ['bradesco/cnab240/bradesco_cnab_240.txt', '1', new Date(2026, 11, 16), 0.05],
    ['caixa/cnab240/caixa_cnab_240.txt', '1', new Date(2026, 11, 16), 0.07],
    ['itau/cnab240/itau_cnab_240.txt', undefined, new Date(2026, 11, 16), 0.09],
    ['santander/cnab240/santander_cnab_240.txt', '1', new Date(2026, 11, 15), 0.11],
    ['sicoob/cnab240/sicoob_cnab_240.txt', '1', new Date(2026, 11, 16), 0.13],
    ['sicredi/cnab240/sicredi_cnab_240.txt', '1', new Date(2026, 11, 16), 0.15],
    ['bradesco/cnab400/bradesco_cnab_400.txt', undefined, undefined, 22.56],
    ['caixa/cnab400/caixa_cnab_400.REM', '1', new Date(2026, 7, 16), 0.17],
    ['itau/cnab400/ITAU_cnab_400.REM', undefined, new Date(2026, 6, 6), 6.76],
    ['santander/cnab400/santander_cnab_400.REM', undefined, undefined, 0.05],
    ['sicoob/cnab400/sicoob_cnab_400.REM', undefined, undefined, 2],
    ['sicredi/cnab400/sicredi_cnab_400.REM', 'A', new Date(2026, 5, 22), 0.12]
  ])('given document file %s when reading then reads the juros of its layout', (examplePath: string, expectedCodigo: string | undefined, expectedData: Date | undefined, expectedJuros: number): void => {
    // Given
    const cnabFile = openExample(examplePath)

    // When
    const result = cnabFile.validate(true, CNAB_DATA_DE_JUROS_FIELDS)
    const boleto = cnabFile.read(CNAB_DATA_DE_JUROS_FIELDS).boletos[0]
    const boletoWithoutExtraFields = cnabFile.read().boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.codigo_de_juros).toBe(expectedCodigo)
    expect(boleto.fields.data_de_juros).toEqual(expectedData)
    expect(boleto.fields.juros).toBe(expectedJuros)
    expect(boletoWithoutExtraFields.fields).not.toHaveProperty('data_de_juros')
  })

  it.each([
    ['banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt', '2', new Date(2027, 0, 21), 2.03],
    ['bradesco/cnab240/bradesco_cnab_240.txt', '2', new Date(2026, 11, 21), 2.05],
    ['caixa/cnab240/caixa_cnab_240.txt', '2', new Date(2027, 0, 21), 2.07],
    ['itau/cnab240/itau_cnab_240.txt', undefined, new Date(2026, 11, 21), 0.19],
    ['santander/cnab240/santander_cnab_240.txt', '2', new Date(2027, 0, 20), 2.11],
    ['sicoob/cnab240/sicoob_cnab_240.txt', '2', new Date(2026, 11, 21), 2.13],
    ['sicredi/cnab240/sicredi_cnab_240.txt', '2', new Date(2026, 11, 21), 2.15],
    ['caixa/cnab400/caixa_cnab_400.REM', '3', new Date(2026, 7, 21), 2.17],
    ['sicoob/cnab400/sicoob_cnab_400.REM', undefined, undefined, 1.5]
  ])('given document file %s when reading then reads the juros of the second boleto', (examplePath: string, expectedCodigo: string | undefined, expectedData: Date | undefined, expectedJuros: number): void => {
    // Given
    const cnabFile = openExample(examplePath)

    // When
    const boleto = cnabFile.read(CNAB_DATA_DE_JUROS_FIELDS).boletos[1]

    // Then
    expect(boleto.fields.codigo_de_juros).toBe(expectedCodigo)
    expect(boleto.fields.data_de_juros).toEqual(expectedData)
    expect(boleto.fields.juros).toBe(expectedJuros)
  })

  it.each([
    ['itau/cnab240/itau_cnab_240.txt', (line: string): boolean => line[7] == '3' && line[13] == 'P', [119, 126], '30022026'],
    ['sicredi/cnab240/sicredi_cnab_240.txt', (line: string): boolean => line[7] == '3' && line[13] == 'P', [119, 126], '30022026'],
    ['sicredi/cnab400/sicredi_cnab_400.REM', (line: string): boolean => line[0] == '1', [21, 28], '20260230']
  ] as Array<[string, (line: string) => boolean, [number, number], string]>)('given document file %s with invalid data de juros when reading then treats it as not informed', (examplePath: string, isJurosLine: (line: string) => boolean, range: [number, number], invalidDate: string): void => {
    // Given
    const lines = readExampleLines(path.join(resPath(), examplePath))
      .map((line: string) => (isJurosLine(line) ? replaceLineRange(line, range, invalidDate) : line))
    const cnabFile = CnabFile.fromLines(lines)

    // When
    const result = cnabFile.validate(true, CNAB_DATA_DE_JUROS_FIELDS)
    const boleto = cnabFile.read(CNAB_DATA_DE_JUROS_FIELDS).boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields).not.toHaveProperty('data_de_juros')
    expect(boleto.fields.juros).toBeDefined()
  })

  interface DescontoCase {
    examplePath: string
    isDescontoLine: (line: string) => boolean
    descontoValues: Array<[[number, number], string]>
    expectedCodigo: string | undefined
    expectedTipo: CnabTipoDeDesconto
  }

  const isSegmentoP = (line: string): boolean => line[7] == '3' && line[13] == 'P'
  const cnab240Desconto: Array<[[number, number], string]> = [[[143, 150], '10122026'], [[151, 165], '000000000001550']]
  const isRegistro1 = (line: string): boolean => line[0] == '1'
  const cnab400Desconto: Array<[[number, number], string]> = [[[174, 179], '101226'], [[180, 192], '0000000001550']]

  const descontoCases: DescontoCase[] = [
    { examplePath: 'banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt', isDescontoLine: isSegmentoP, descontoValues: [[[142, 142], '2'], ...cnab240Desconto], expectedCodigo: '2', expectedTipo: CnabTipoDeDesconto.PERCENTUAL },
    { examplePath: 'bradesco/cnab240/bradesco_cnab_240.txt', isDescontoLine: isSegmentoP, descontoValues: [[[142, 142], '2'], ...cnab240Desconto], expectedCodigo: '2', expectedTipo: CnabTipoDeDesconto.PERCENTUAL },
    { examplePath: 'caixa/cnab240/caixa_cnab_240.txt', isDescontoLine: isSegmentoP, descontoValues: [[[142, 142], '2'], ...cnab240Desconto], expectedCodigo: '2', expectedTipo: CnabTipoDeDesconto.PERCENTUAL },
    { examplePath: 'itau/cnab240/itau_cnab_240.txt', isDescontoLine: isSegmentoP, descontoValues: cnab240Desconto, expectedCodigo: undefined, expectedTipo: CnabTipoDeDesconto.VALOR_FIXO },
    { examplePath: 'santander/cnab240/santander_cnab_240.txt', isDescontoLine: isSegmentoP, descontoValues: [[[142, 142], '2'], ...cnab240Desconto], expectedCodigo: '2', expectedTipo: CnabTipoDeDesconto.PERCENTUAL },
    { examplePath: 'sicoob/cnab240/sicoob_cnab_240.txt', isDescontoLine: isSegmentoP, descontoValues: [[[142, 142], '2'], ...cnab240Desconto], expectedCodigo: '2', expectedTipo: CnabTipoDeDesconto.PERCENTUAL },
    { examplePath: 'sicredi/cnab240/sicredi_cnab_240.txt', isDescontoLine: isSegmentoP, descontoValues: [[[142, 142], '2'], ...cnab240Desconto], expectedCodigo: '2', expectedTipo: CnabTipoDeDesconto.PERCENTUAL },
    { examplePath: 'banco-do-brasil/cnab400/banco_do_brasil_cnab_400.REM', isDescontoLine: (line: string): boolean => line[0] == '7', descontoValues: cnab400Desconto, expectedCodigo: undefined, expectedTipo: CnabTipoDeDesconto.VALOR_FIXO },
    { examplePath: 'bradesco/cnab400/bradesco_cnab_400.txt', isDescontoLine: isRegistro1, descontoValues: cnab400Desconto, expectedCodigo: undefined, expectedTipo: CnabTipoDeDesconto.VALOR_FIXO },
    { examplePath: 'caixa/cnab400/caixa_cnab_400.REM', isDescontoLine: isRegistro1, descontoValues: [[[84, 84], '2'], ...cnab400Desconto], expectedCodigo: '2', expectedTipo: CnabTipoDeDesconto.PERCENTUAL },
    { examplePath: 'itau/cnab400/ITAU_cnab_400.REM', isDescontoLine: isRegistro1, descontoValues: cnab400Desconto, expectedCodigo: undefined, expectedTipo: CnabTipoDeDesconto.VALOR_FIXO },
    { examplePath: 'itau/cnab400/ITAU_cnab_400.REM', isDescontoLine: isRegistro1, descontoValues: [[[157, 158], '30'], ...cnab400Desconto], expectedCodigo: '30', expectedTipo: CnabTipoDeDesconto.VALOR_POR_ANTECIPACAO },
    { examplePath: 'itau/cnab400/ITAU_cnab_400.REM', isDescontoLine: isRegistro1, descontoValues: [[[159, 160], '30'], ...cnab400Desconto], expectedCodigo: '30', expectedTipo: CnabTipoDeDesconto.VALOR_POR_ANTECIPACAO },
    { examplePath: 'santander/cnab400/santander_cnab_400.REM', isDescontoLine: isRegistro1, descontoValues: cnab400Desconto, expectedCodigo: undefined, expectedTipo: CnabTipoDeDesconto.VALOR_FIXO },
    { examplePath: 'sicoob/cnab400/sicoob_cnab_400.REM', isDescontoLine: isRegistro1, descontoValues: cnab400Desconto, expectedCodigo: undefined, expectedTipo: CnabTipoDeDesconto.VALOR_FIXO },
    { examplePath: 'sicredi/cnab400/sicredi_cnab_400.REM', isDescontoLine: isRegistro1, descontoValues: [[[18, 18], 'B'], ...cnab400Desconto], expectedCodigo: 'B', expectedTipo: CnabTipoDeDesconto.PERCENTUAL }
  ]

  it.each(descontoCases)('given document file $examplePath with a desconto 1 when reading then reads it from the positions of its layout', ({ examplePath, isDescontoLine, descontoValues, expectedCodigo, expectedTipo }: DescontoCase): void => {
    // Given
    const lines = readExampleLines(path.join(resPath(), examplePath))
    const descontoLineIndex = lines.findIndex(isDescontoLine)
    lines[descontoLineIndex] = descontoValues.reduce((filledLine, [range, value]) => replaceLineRange(filledLine, range, value), lines[descontoLineIndex])
    const cnabFile = CnabFile.fromLines(lines)

    // When
    const result = cnabFile.validate(true)
    const boleto = cnabFile.read().boletos[0]
    const codigo = (boleto.fields.codigo_de_desconto_1 as string | undefined) ?? null

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.codigo_de_desconto_1).toBe(expectedCodigo)
    expect(boleto.fields.data_de_desconto_1).toEqual(new Date(2026, 11, 10))
    expect(boleto.fields.valor_de_desconto_1).toBe(15.5)
    expect(getTipoDeDesconto(cnabFile.bank, cnabFile.format, codigo)).toBe(expectedTipo)
  })

  interface BancoDoBrasilDescontoCase {
    description: string
    lineValues: Array<[[number, number], string]>
    expectedCodigo: string | undefined
    expectedData: Date | undefined
    expectedValor: number | undefined
    expectedTipo: CnabTipoDeDesconto
  }

  const bancoDoBrasilDescontoCases: BancoDoBrasilDescontoCase[] = [
    {
      description: 'a desconto per day of antecipação dated 777777',
      lineValues: [[[109, 110], '01'], [[174, 179], '777777'], [[180, 192], '0000000000150']],
      expectedCodigo: '777777',
      expectedData: undefined,
      expectedValor: 1.5,
      expectedTipo: CnabTipoDeDesconto.VALOR_POR_ANTECIPACAO
    },
    {
      description: 'comando 35 holding the multa in the desconto positions',
      lineValues: [[[109, 110], '35'], [[174, 174], '1'], [[175, 180], '101226'], [[181, 192], '000000001550']],
      expectedCodigo: undefined,
      expectedData: undefined,
      expectedValor: undefined,
      expectedTipo: CnabTipoDeDesconto.VALOR_FIXO
    },
    {
      description: 'comando 01 in the Vendor modalidade holding the operação date and taxas',
      lineValues: [[[102, 106], '08VDR'], [[109, 110], '01'], [[174, 179], '101226'], [[180, 192], '0150002500100']],
      expectedCodigo: undefined,
      expectedData: undefined,
      expectedValor: undefined,
      expectedTipo: CnabTipoDeDesconto.VALOR_FIXO
    }
  ]

  it.each(bancoDoBrasilDescontoCases)('given banco do brasil cnab400 with $description when reading then reads only the desconto the manual defines', ({ lineValues, expectedCodigo, expectedData, expectedValor, expectedTipo }: BancoDoBrasilDescontoCase): void => {
    // Given
    const lines = readExampleLines(path.join(resPath(), 'banco-do-brasil/cnab400/banco_do_brasil_cnab_400.REM'))
    const registro7Index = lines.findIndex((line: string): boolean => line[0] == '7')
    lines[registro7Index] = lineValues.reduce((filledLine, [range, value]) => replaceLineRange(filledLine, range, value), lines[registro7Index])
    const cnabFile = CnabFile.fromLines(lines)

    // When
    const result = cnabFile.validate(true)
    const boleto = cnabFile.read().boletos[0]
    const codigo = (boleto.fields.codigo_de_desconto_1 as string | undefined) ?? null

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.codigo_de_desconto_1).toBe(expectedCodigo)
    expect(boleto.fields.data_de_desconto_1).toEqual(expectedData)
    expect(boleto.fields.valor_de_desconto_1).toBe(expectedValor)
    expect(getTipoDeDesconto(cnabFile.bank, cnabFile.format, codigo)).toBe(expectedTipo)
  })

  interface DescontosAdicionaisCase {
    examplePath: string
    fillDescontos: (lines: string[]) => string[]
    expectedCodigos: [string | undefined, string | undefined]
    boletoIndex?: number
  }

  function fillLine(line: string, values: Array<[[number, number], string]>): string {
    return values.reduce((filledLine, [range, value]) => replaceLineRange(filledLine, range, value), line)
  }

  function fillBancoDoBrasil240Descontos(lines: string[], codigos: [string, string, string]): string[] {
    const segmentoPIndex = lines.findIndex(isSegmentoP)
    const segmentoRIndex = lines.findIndex((line: string): boolean => line[7] == '3' && line[13] == 'R')
    const filledLines = [...lines]
    filledLines[segmentoPIndex] = fillLine(lines[segmentoPIndex], [
      [[142, 142], codigos[0]], [[143, 150], '08122026'], [[151, 165], '000000000002000']
    ])
    filledLines[segmentoRIndex] = fillLine(lines[segmentoRIndex], [
      [[18, 18], codigos[1]], [[19, 26], '10122026'], [[27, 41], '000000000001550'],
      [[42, 42], codigos[2]], [[43, 50], '12122026'], [[51, 65], '000000000000300']
    ])
    return filledLines
  }

  function fillCnab240SegmentoR(lines: string[], codigos: [string, string] | null): string[] {
    const segmentoRIndex = lines.findIndex((line: string): boolean => line[7] == '3' && line[13] == 'R')
    const codigoValues: Array<[[number, number], string]> = codigos == null ? [] : [[[18, 18], codigos[0]], [[42, 42], codigos[1]]]
    const filledLines = [...lines]
    filledLines[segmentoRIndex] = fillLine(lines[segmentoRIndex], [
      ...codigoValues,
      [[19, 26], '10122026'], [[27, 41], '000000000001550'],
      [[43, 50], '12122026'], [[51, 65], '000000000000300']
    ])
    return filledLines
  }

  const descontosAdicionaisCases: DescontosAdicionaisCase[] = [
    {
      examplePath: 'banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt',
      fillDescontos: (lines: string[]): string[] => fillBancoDoBrasil240Descontos(lines, ['1', '1', '1']),
      expectedCodigos: ['1', '1']
    },
    {
      examplePath: 'bradesco/cnab240/bradesco_cnab_240.txt',
      fillDescontos: (lines: string[]): string[] => fillCnab240SegmentoR(lines, ['1', '2']),
      expectedCodigos: ['1', '2']
    },
    {
      examplePath: 'caixa/cnab240/caixa_cnab_240.txt',
      fillDescontos: (lines: string[]): string[] => fillCnab240SegmentoR(lines, ['1', '2']),
      expectedCodigos: ['1', '2']
    },
    {
      examplePath: 'itau/cnab240/itau_cnab_240.txt',
      fillDescontos: (lines: string[]): string[] => fillCnab240SegmentoR(lines, null),
      expectedCodigos: [undefined, undefined],
      boletoIndex: 1
    },
    {
      examplePath: 'santander/cnab240/santander_cnab_240.txt',
      fillDescontos: (lines: string[]): string[] => fillCnab240SegmentoR(lines, ['1', '2']),
      expectedCodigos: ['1', '2']
    },
    {
      examplePath: 'sicoob/cnab240/sicoob_cnab_240.txt',
      fillDescontos: (lines: string[]): string[] => fillCnab240SegmentoR(lines, ['1', '2']),
      expectedCodigos: ['1', '2']
    },
    {
      examplePath: 'sicredi/cnab240/sicredi_cnab_240.txt',
      fillDescontos: (lines: string[]): string[] => fillCnab240SegmentoR(lines, ['1', '2']),
      expectedCodigos: ['1', '2']
    },
    {
      examplePath: 'banco-do-brasil/cnab400/banco_do_brasil_cnab_400.REM',
      fillDescontos: (lines: string[]): string[] => {
        const registro7Index = lines.findIndex((line: string): boolean => line[0] == '7')
        const registro5Descontos = fillLine('5' + ' '.repeat(399), [
          [[2, 3], '07'],
          [[4, 9], '101226'], [[10, 26], '00000000000001550'],
          [[27, 32], '121226'], [[33, 49], '00000000000000300']
        ])
        return [...lines.slice(0, registro7Index + 1), registro5Descontos, ...lines.slice(registro7Index + 1)]
      },
      expectedCodigos: [undefined, undefined]
    },
    {
      examplePath: 'bradesco/cnab400/bradesco_cnab_400.txt',
      fillDescontos: (lines: string[]): string[] => {
        const registro2Index = lines.findIndex((line: string): boolean => line[0] == '2')
        const filledLines = [...lines]
        filledLines[registro2Index] = fillLine(lines[registro2Index], [
          [[322, 327], '101226'], [[328, 340], '0000000001550'],
          [[341, 346], '121226'], [[347, 359], '0000000000300']
        ])
        return filledLines
      },
      expectedCodigos: [undefined, undefined]
    },
    {
      examplePath: 'sicredi/cnab400/sicredi_cnab_400.REM',
      fillDescontos: (lines: string[]): string[] => {
        const registro1Index = lines.findIndex((line: string): boolean => line[0] == '1')
        const registro7Descontos = fillLine('7' + ' '.repeat(399), [
          [[55, 60], '101226'], [[61, 73], '0000000001550'],
          [[74, 79], '121226'], [[80, 92], '0000000000300']
        ])
        return [...lines.slice(0, registro1Index + 1), registro7Descontos, ...lines.slice(registro1Index + 1)]
      },
      expectedCodigos: [undefined, undefined]
    }
  ]

  it.each(descontosAdicionaisCases)('given document file $examplePath with descontos 2 and 3 when reading with CNAB_DESCONTOS_2_E_3_FIELDS then reads each one from its own positions', ({ examplePath, fillDescontos, expectedCodigos, boletoIndex = 0 }: DescontosAdicionaisCase): void => {
    // Given
    const lines = fillDescontos(readExampleLines(path.join(resPath(), examplePath)))
    const cnabFile = CnabFile.fromLines(lines)

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)
    const boleto = cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS).boletos[boletoIndex]
    const boletoWithoutExtraFields = cnabFile.read().boletos[boletoIndex]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.codigo_de_desconto_2).toBe(expectedCodigos[0])
    expect(boleto.fields.data_de_desconto_2).toEqual(new Date(2026, 11, 10))
    expect(boleto.fields.valor_de_desconto_2).toBe(15.5)
    expect(boleto.fields.codigo_de_desconto_3).toBe(expectedCodigos[1])
    expect(boleto.fields.data_de_desconto_3).toEqual(new Date(2026, 11, 12))
    expect(boleto.fields.valor_de_desconto_3).toBe(3)
    expect(boletoWithoutExtraFields.fields).not.toHaveProperty('valor_de_desconto_2')
  })

  interface SantanderDesconto2Case {
    description: string
    dataDeDesconto2: string
    expectedData: Date | undefined
    expectedValor: number | undefined
  }

  const santanderDesconto2Cases: SantanderDesconto2Case[] = [
    { description: 'a desconto 2 date and a value in 206-218', dataDeDesconto2: '101226', expectedData: new Date(2026, 11, 10), expectedValor: 15.5 },
    { description: 'a value in 206-218 and no desconto 2 date, which is an abatimento', dataDeDesconto2: '000000', expectedData: undefined, expectedValor: undefined }
  ]

  it.each(santanderDesconto2Cases)('given santander cnab400 with $description when reading with CNAB_DESCONTOS_2_E_3_FIELDS then reads the desconto 2 only when it is dated', ({ dataDeDesconto2, expectedData, expectedValor }: SantanderDesconto2Case): void => {
    // Given
    const lines = readExampleLines(path.join(resPath(), 'santander/cnab400/santander_cnab_400.REM'))
    const registro1Index = lines.findIndex(isRegistro1)
    lines[registro1Index] = fillLine(lines[registro1Index], [[[71, 76], dataDeDesconto2], [[206, 218], '0000000001550']])
    const cnabFile = CnabFile.fromLines(lines)

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)
    const boleto = cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS).boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.data_de_desconto_2).toEqual(expectedData)
    expect(boleto.fields.valor_de_desconto_2).toBe(expectedValor)
    expect(boleto.fields).not.toHaveProperty('valor_de_desconto_3')
  })

  interface CodigoRepetidoCase {
    description: string
    codigos: [string, string, string]
    expectedFieldKeys: string[]
  }

  const codigoRepetidoCases: CodigoRepetidoCase[] = [
    { description: 'a desconto 2 code other than the desconto 1 code', codigos: ['1', '2', '1'], expectedFieldKeys: ['codigo_de_desconto_2'] },
    { description: 'a desconto 3 code other than the desconto 1 code', codigos: ['1', '1', '2'], expectedFieldKeys: ['codigo_de_desconto_3'] },
    { description: 'descontos 2 and 3 codes and no desconto 1 code', codigos: ['0', '1', '1'], expectedFieldKeys: ['codigo_de_desconto_2', 'codigo_de_desconto_3'] }
  ]

  it.each(codigoRepetidoCases)('given banco do brasil cnab240 with $description when validating then rejects the code that does not repeat the desconto 1 code', ({ codigos, expectedFieldKeys }: CodigoRepetidoCase): void => {
    // Given
    const lines = fillBancoDoBrasil240Descontos(readExampleLines(path.join(resPath(), 'banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt')), codigos)
    const cnabFile = CnabFile.fromLines(lines)

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)

    // Then
    const expectedErrors = expectedFieldKeys.map(fieldKey => ({
      fieldKey,
      message: expect.stringContaining('diferente do código do primeiro desconto')
    }))
    expect(result.isValid).toBe(false)
    expect(result.errors).toMatchObject(expectedErrors)
  })

  interface InvalidValue {
    range: [number, number]
    value: string
    fieldKey: string
  }

  interface BancoDoBrasilCase {
    fieldGroup: string
    examplePath: string
    extraFields: CnabFieldClass[]
    isEspecieLine: (line: string) => boolean
    especieRange: [number, number]
    isInvalidLine: (line: string) => boolean
    invalidValues: InvalidValue[]
    insertedLine?: string
  }

  const especiesWithoutJurosMultaAndDesconto = ['31', '32']
  const invalidEspecies = ['  ', '77']

  const isBancoDoBrasil240SegmentoP = (line: string): boolean => line[7] == '3' && line[13] == 'P'
  const isBancoDoBrasil400Registro7 = (line: string): boolean => line[0] == '7'

  const bancoDoBrasilCases: BancoDoBrasilCase[] = [
    {
      fieldGroup: 'juros',
      examplePath: 'banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt',
      extraFields: CNAB_DATA_DE_JUROS_FIELDS,
      isEspecieLine: isBancoDoBrasil240SegmentoP,
      especieRange: [107, 108],
      isInvalidLine: isBancoDoBrasil240SegmentoP,
      invalidValues: [
        { range: [118, 118], value: '9', fieldKey: 'codigo_de_juros' },
        { range: [127, 141], value: 'A'.repeat(15), fieldKey: 'juros' },
        { range: [119, 126], value: '99999999', fieldKey: 'data_de_juros' }
      ]
    },
    {
      fieldGroup: 'juros',
      examplePath: 'banco-do-brasil/cnab400/banco_do_brasil_cnab_400.REM',
      extraFields: CNAB_DATA_DE_JUROS_FIELDS,
      isEspecieLine: isBancoDoBrasil400Registro7,
      especieRange: [148, 149],
      isInvalidLine: isBancoDoBrasil400Registro7,
      invalidValues: [
        { range: [161, 173], value: 'A'.repeat(13), fieldKey: 'juros' }
      ]
    },
    {
      fieldGroup: 'multa',
      examplePath: 'banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt',
      extraFields: CNAB_DATA_DE_MULTA_FIELDS,
      isEspecieLine: isBancoDoBrasil240SegmentoP,
      especieRange: [107, 108],
      isInvalidLine: (line: string): boolean => line[7] == '3' && line[13] == 'R',
      invalidValues: [
        { range: [66, 66], value: '8', fieldKey: 'codigo_de_multa' },
        { range: [75, 89], value: 'A'.repeat(15), fieldKey: 'multa' },
        { range: [67, 74], value: '99999999', fieldKey: 'data_de_multa' }
      ]
    },
    {
      fieldGroup: 'multa',
      examplePath: 'banco-do-brasil/cnab400/banco_do_brasil_cnab_400.REM',
      extraFields: CNAB_DATA_DE_MULTA_FIELDS,
      isEspecieLine: isBancoDoBrasil400Registro7,
      especieRange: [148, 149],
      isInvalidLine: (line: string): boolean => line.startsWith('599'),
      invalidValues: [
        { range: [4, 4], value: '8', fieldKey: 'codigo_de_multa' },
        { range: [11, 22], value: 'A'.repeat(12), fieldKey: 'multa' },
        { range: [5, 10], value: '999999', fieldKey: 'data_de_multa' }
      ]
    },
    {
      fieldGroup: 'desconto 1',
      examplePath: 'banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt',
      extraFields: [],
      isEspecieLine: isBancoDoBrasil240SegmentoP,
      especieRange: [107, 108],
      isInvalidLine: isBancoDoBrasil240SegmentoP,
      invalidValues: [
        { range: [142, 142], value: '9', fieldKey: 'codigo_de_desconto_1' },
        { range: [143, 150], value: '99999999', fieldKey: 'data_de_desconto_1' },
        { range: [151, 165], value: 'A'.repeat(15), fieldKey: 'valor_de_desconto_1' }
      ]
    },
    {
      fieldGroup: 'desconto 1',
      examplePath: 'banco-do-brasil/cnab400/banco_do_brasil_cnab_400.REM',
      extraFields: [],
      isEspecieLine: isBancoDoBrasil400Registro7,
      especieRange: [148, 149],
      isInvalidLine: isBancoDoBrasil400Registro7,
      invalidValues: [
        { range: [174, 179], value: '999999', fieldKey: 'data_de_desconto_1' },
        { range: [180, 192], value: 'A'.repeat(13), fieldKey: 'valor_de_desconto_1' }
      ]
    },
    {
      fieldGroup: 'descontos 2 e 3',
      examplePath: 'banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt',
      extraFields: CNAB_DESCONTOS_2_E_3_FIELDS,
      isEspecieLine: isBancoDoBrasil240SegmentoP,
      especieRange: [107, 108],
      isInvalidLine: (line: string): boolean => line[7] == '3' && line[13] == 'R',
      invalidValues: [
        { range: [18, 18], value: '9', fieldKey: 'codigo_de_desconto_2' },
        { range: [19, 26], value: '99999999', fieldKey: 'data_de_desconto_2' },
        { range: [27, 41], value: 'A'.repeat(15), fieldKey: 'valor_de_desconto_2' },
        { range: [42, 42], value: '9', fieldKey: 'codigo_de_desconto_3' },
        { range: [43, 50], value: '99999999', fieldKey: 'data_de_desconto_3' },
        { range: [51, 65], value: 'A'.repeat(15), fieldKey: 'valor_de_desconto_3' }
      ]
    },
    {
      fieldGroup: 'descontos 2 e 3',
      examplePath: 'banco-do-brasil/cnab400/banco_do_brasil_cnab_400.REM',
      extraFields: CNAB_DESCONTOS_2_E_3_FIELDS,
      isEspecieLine: isBancoDoBrasil400Registro7,
      especieRange: [148, 149],
      isInvalidLine: (line: string): boolean => line.startsWith('507'),
      invalidValues: [
        { range: [4, 9], value: '999999', fieldKey: 'data_de_desconto_2' },
        { range: [10, 26], value: 'A'.repeat(17), fieldKey: 'valor_de_desconto_2' },
        { range: [27, 32], value: '999999', fieldKey: 'data_de_desconto_3' },
        { range: [33, 49], value: 'A'.repeat(17), fieldKey: 'valor_de_desconto_3' }
      ],
      insertedLine: '507' + ' '.repeat(397)
    }
  ]

  function bancoDoBrasilFile(bancoDoBrasilCase: BancoDoBrasilCase, especie: string): CnabFile {
    const lines = readExampleLines(path.join(resPath(), bancoDoBrasilCase.examplePath))
    const especieIndex = lines.findIndex(bancoDoBrasilCase.isEspecieLine)
    lines[especieIndex] = replaceLineRange(lines[especieIndex], bancoDoBrasilCase.especieRange, especie)
    if (bancoDoBrasilCase.insertedLine != null) {
      lines.splice(especieIndex + 1, 0, bancoDoBrasilCase.insertedLine)
    }
    const invalidIndex = lines.findIndex((line, index) => index >= especieIndex && bancoDoBrasilCase.isInvalidLine(line))
    lines[invalidIndex] = bancoDoBrasilCase.invalidValues.reduce((line, invalid) => replaceLineRange(line, invalid.range, invalid.value), lines[invalidIndex])
    return CnabFile.fromLines(lines)
  }

  describe.each(especiesWithoutJurosMultaAndDesconto)('given especie %s', (especie: string): void => {
    it.each(bancoDoBrasilCases)('in document file $examplePath with invalid $fieldGroup when reading then dispenses the $fieldGroup', (bancoDoBrasilCase: BancoDoBrasilCase): void => {
      // Given
      const cnabFile = bancoDoBrasilFile(bancoDoBrasilCase, especie)

      // When
      const result = cnabFile.validate(true, bancoDoBrasilCase.extraFields)
      const boleto = cnabFile.read(bancoDoBrasilCase.extraFields).boletos[0]

      // Then
      expect(result).toEqual({ isValid: true, errors: [] })
      expect(boleto.fields.especie_do_titulo).toBe(especie)
      for (const invalid of bancoDoBrasilCase.invalidValues) {
        expect(boleto.fields).not.toHaveProperty(invalid.fieldKey)
      }
    })
  })

  it.each(bancoDoBrasilCases)('given document file $examplePath with especie 02 and invalid $fieldGroup when validating then rejects the $fieldGroup', (bancoDoBrasilCase: BancoDoBrasilCase): void => {
    // Given
    const cnabFile = bancoDoBrasilFile(bancoDoBrasilCase, '02')

    // When
    const result = cnabFile.validate(true, bancoDoBrasilCase.extraFields)

    // Then
    const expectedErrors = bancoDoBrasilCase.invalidValues.map(invalid => ({ fieldKey: invalid.fieldKey }))
    expect(result.isValid).toBe(false)
    expect(result.errors).toMatchObject(expectedErrors)
  })

  describe.each(invalidEspecies)('given invalid especie "%s"', (especie: string): void => {
    it.each(bancoDoBrasilCases)('in document file $examplePath with invalid $fieldGroup when validating then rejects the especie and the $fieldGroup', (bancoDoBrasilCase: BancoDoBrasilCase): void => {
      // Given
      const cnabFile = bancoDoBrasilFile(bancoDoBrasilCase, especie)

      // When
      const result = cnabFile.validate(true, bancoDoBrasilCase.extraFields)

      // Then
      const invalidErrors = bancoDoBrasilCase.invalidValues.map(invalid => ({ fieldKey: invalid.fieldKey }))
      const expectedErrors = [{ fieldKey: 'especie_do_titulo' }, ...invalidErrors]
      expect(result.isValid).toBe(false)
      expect(result.errors).toMatchObject(expectedErrors)
    })
  })

  it('given bradesco cnab240 file with invalid data de juros when reading then rejects the file', (): void => {
    // Given
    const lines = readExampleLines(path.join(resPath(), 'bradesco/cnab240/bradesco_cnab_240.txt'))
      .map((line: string) => (line[7] == '3' && line[13] == 'P' ? replaceLineRange(line, [119, 126], '30022026') : line))
    const cnabFile = CnabFile.fromLines(lines)

    // When / Then
    expect(() => cnabFile.read(CNAB_DATA_DE_JUROS_FIELDS)).toThrow(CnabInvalidFileException)
  })

  it.each([
    ['banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt', '2', new Date(2026, 11, 16), 1],
    ['bradesco/cnab240/bradesco_cnab_240.txt', '2', new Date(2026, 11, 15), 2.2],
    ['caixa/cnab240/caixa_cnab_240.txt', '2', new Date(2026, 11, 16), 2.5],
    ['itau/cnab240/itau_cnab_240.txt', undefined, undefined, undefined],
    ['santander/cnab240/santander_cnab_240.txt', '2', new Date(2026, 11, 16), 1.5],
    ['sicoob/cnab240/sicoob_cnab_240.txt', '0', undefined, undefined],
    ['sicredi/cnab240/sicredi_cnab_240.txt', '2', new Date(2026, 11, 16), 2.3],
    ['banco-do-brasil/cnab400/banco_do_brasil_cnab_400.REM', '2', new Date(2026, 6, 21), 2.6],
    ['bradesco/cnab400/bradesco_cnab_400.txt', '2', undefined, 2.4],
    ['caixa/cnab400/caixa_cnab_400.REM', undefined, new Date(2026, 7, 16), 5],
    ['itau/cnab400/ITAU_cnab_400.REM', '2', new Date(2026, 6, 6), 2.7],
    ['santander/cnab400/santander_cnab_400.REM', '4', new Date(2026, 5, 22), 4],
    ['sicoob/cnab400/sicoob_cnab_400.REM', undefined, undefined, 2.8],
    ['sicredi/cnab400/sicredi_cnab_400.REM', undefined, undefined, 2.9]
  ])('given document file %s when reading then reads the multa of its layout', (examplePath: string, expectedCodigo: string | undefined, expectedData: Date | undefined, expectedMulta: number | undefined): void => {
    // Given
    const cnabFile = openExample(examplePath)

    // When
    const result = cnabFile.validate(true, CNAB_DATA_DE_MULTA_FIELDS)
    const boleto = cnabFile.read(CNAB_DATA_DE_MULTA_FIELDS).boletos[0]
    const boletoWithoutExtraFields = cnabFile.read().boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.codigo_de_multa).toBe(expectedCodigo)
    expect(boleto.fields.data_de_multa).toEqual(expectedData)
    expect(boleto.fields.multa).toBe(expectedMulta)
    expect(boletoWithoutExtraFields.fields).not.toHaveProperty('data_de_multa')
  })

  it('given banco do brasil cnab240 boleto with zeroed segment R multa when reading then has no multa', (): void => {
    // Given
    const cnabFile = openExample('banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt')

    // When
    const boleto = cnabFile.read(CNAB_DATA_DE_MULTA_FIELDS).boletos[2]

    // Then
    expect(boleto.fields).not.toHaveProperty('codigo_de_multa')
    expect(boleto.fields).not.toHaveProperty('data_de_multa')
    expect(boleto.fields).not.toHaveProperty('multa')
  })

  it('given banco do brasil cnab400 boleto without registro 5 de multa when reading then has no multa', (): void => {
    // Given
    const lines = readExampleLines(path.join(resPath(), 'banco-do-brasil/cnab400/banco_do_brasil_cnab_400.REM'))
    const multaLines = lines.filter((line: string) => line.startsWith('599'))
    const linesWithoutSecondMulta = lines.filter((line: string) => line !== multaLines[1])
    const boletosWithMulta = CnabFile.fromLines(lines).read(CNAB_DATA_DE_MULTA_FIELDS).boletos
    const cnabFile = CnabFile.fromLines(linesWithoutSecondMulta)

    // When
    const boletos = cnabFile.read(CNAB_DATA_DE_MULTA_FIELDS).boletos

    // Then
    expect(boletos[0].fields).toEqual(boletosWithMulta[0].fields)
    expect(boletos[1].fields).not.toHaveProperty('codigo_de_multa')
    expect(boletos[1].fields).not.toHaveProperty('data_de_multa')
    expect(boletos[1].fields).not.toHaveProperty('multa')
    expect(boletos[2].fields).toEqual(boletosWithMulta[2].fields)
  })

  it.each([
    ['banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt', '2', new Date(2027, 0, 21), 1.25],
    ['bradesco/cnab240/bradesco_cnab_240.txt', '2', new Date(2026, 11, 20), 2],
    ['itau/cnab240/itau_cnab_240.txt', '2', new Date(2026, 11, 21), 3],
    ['santander/cnab240/santander_cnab_240.txt', '1', new Date(2027, 0, 21), 3.4],
    ['sicoob/cnab240/sicoob_cnab_240.txt', '2', new Date(2026, 11, 21), 1.75],
    ['sicredi/cnab240/sicredi_cnab_240.txt', '1', new Date(2026, 11, 21), 4.1],
    ['caixa/cnab400/caixa_cnab_400.REM', undefined, new Date(2026, 7, 21), 6.3],
    ['sicoob/cnab400/sicoob_cnab_400.REM', undefined, undefined, 1.9],
    ['sicredi/cnab400/sicredi_cnab_400.REM', 'A', new Date(2026, 5, 29), 3.6]
  ])('given document file %s when reading then reads the multa of the second boleto', (examplePath: string, expectedCodigo: string | undefined, expectedData: Date | undefined, expectedMulta: number): void => {
    // Given
    const cnabFile = openExample(examplePath)

    // When
    const boleto = cnabFile.read(CNAB_DATA_DE_MULTA_FIELDS).boletos[1]

    // Then
    expect(boleto.fields.codigo_de_multa).toBe(expectedCodigo)
    expect(boleto.fields.data_de_multa).toEqual(expectedData)
    expect(boleto.fields.multa).toBe(expectedMulta)
  })

  it.each([
    ['santander/cnab240/santander_cnab_240.txt', (line: string): boolean => line[7] == '3' && line[13] == 'R', [67, 74], '30022026'],
    ['sicredi/cnab240/sicredi_cnab_240.txt', (line: string): boolean => line[7] == '3' && line[13] == 'R', [67, 74], '30022026'],
    ['sicredi/cnab400/sicredi_cnab_400.REM', (line: string): boolean => line[0] == '1', [29, 36], '20260230']
  ] as Array<[string, (line: string) => boolean, [number, number], string]>)('given document file %s with invalid data de multa when reading then treats it as not informed', (examplePath: string, isMultaLine: (line: string) => boolean, range: [number, number], invalidDate: string): void => {
    // Given
    const lines = readExampleLines(path.join(resPath(), examplePath))
      .map((line: string) => (isMultaLine(line) ? replaceLineRange(line, range, invalidDate) : line))
    const cnabFile = CnabFile.fromLines(lines)

    // When
    const result = cnabFile.validate(true, CNAB_DATA_DE_MULTA_FIELDS)
    const boleto = cnabFile.read(CNAB_DATA_DE_MULTA_FIELDS).boletos[1]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields).not.toHaveProperty('data_de_multa')
    expect(boleto.fields.multa).toBeDefined()
  })

  it('given bradesco cnab240 file with invalid data de multa when reading then rejects the file', (): void => {
    // Given
    const lines = readExampleLines(path.join(resPath(), 'bradesco/cnab240/bradesco_cnab_240.txt'))
      .map((line: string) => (line[7] == '3' && line[13] == 'R' ? replaceLineRange(line, [67, 74], '30022026') : line))
    const cnabFile = CnabFile.fromLines(lines)

    // When / Then
    expect(() => cnabFile.read(CNAB_DATA_DE_MULTA_FIELDS)).toThrow(CnabInvalidFileException)
  })

  it.each([
    ['banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt', '02', CnabEspecieDoTitulo.DUPLICATA_MERCANTIL],
    ['bradesco/cnab240/bradesco_cnab_240.txt', '02', CnabEspecieDoTitulo.DUPLICATA_MERCANTIL],
    ['caixa/cnab240/caixa_cnab_240.txt', '02', CnabEspecieDoTitulo.DUPLICATA_MERCANTIL],
    ['itau/cnab240/itau_cnab_240.txt', '01', CnabEspecieDoTitulo.DUPLICATA_MERCANTIL],
    ['santander/cnab240/santander_cnab_240.txt', '02', CnabEspecieDoTitulo.DUPLICATA_MERCANTIL],
    ['sicoob/cnab240/sicoob_cnab_240.txt', '02', CnabEspecieDoTitulo.DUPLICATA_MERCANTIL],
    ['sicredi/cnab240/sicredi_cnab_240.txt', '03', CnabEspecieDoTitulo.DUPLICATA_MERCANTIL_POR_INDICACAO],
    ['banco-do-brasil/cnab400/banco_do_brasil_cnab_400.REM', '01', CnabEspecieDoTitulo.DUPLICATA_MERCANTIL],
    ['bradesco/cnab400/bradesco_cnab_400.txt', '01', CnabEspecieDoTitulo.DUPLICATA_MERCANTIL],
    ['caixa/cnab400/caixa_cnab_400.REM', '01', CnabEspecieDoTitulo.DUPLICATA_MERCANTIL],
    ['itau/cnab400/ITAU_cnab_400.REM', '01', CnabEspecieDoTitulo.DUPLICATA_MERCANTIL],
    ['santander/cnab400/santander_cnab_400.REM', '01', CnabEspecieDoTitulo.DUPLICATA_MERCANTIL],
    ['sicoob/cnab400/sicoob_cnab_400.REM', '01', CnabEspecieDoTitulo.DUPLICATA_MERCANTIL],
    ['sicredi/cnab400/sicredi_cnab_400.REM', 'A', CnabEspecieDoTitulo.DUPLICATA_MERCANTIL_POR_INDICACAO]
  ])('given document file %s when reading the first boleto then identifies its especie do titulo', (examplePath: string, expectedCodigo: string, expectedEspecie: CnabEspecieDoTitulo): void => {
    // Given
    const cnabFile = openExample(examplePath)

    // When
    const boleto = cnabFile.read().boletos[0]

    // Then
    expect(boleto.fields.especie_do_titulo).toBe(expectedCodigo)
    expect(getEspecieDoTitulo(cnabFile.bank, cnabFile.format, boleto.fields.especie_do_titulo as string)).toBe(expectedEspecie)
  })

  it.each([
    ['banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt', 'an especie outside the table', (line: string): boolean => line[7] == '3' && line[13] == 'P', [107, 108], '99'],
    ['banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt', 'a blank especie', (line: string): boolean => line[7] == '3' && line[13] == 'P', [107, 108], '  '],
    ['banco-do-brasil/cnab400/banco_do_brasil_cnab_400.REM', 'an especie outside the table', (line: string): boolean => line[0] == '7', [148, 149], '99'],
    ['banco-do-brasil/cnab400/banco_do_brasil_cnab_400.REM', 'a blank especie', (line: string): boolean => line[0] == '7', [148, 149], '  ']
  ] as Array<[string, string, (line: string) => boolean, [number, number], string]>)('given document file %s with %s when validating then rejects the file because of the especie do titulo', (examplePath: string, _: string, isEspecieLine: (line: string) => boolean, range: [number, number], especie: string): void => {
    // Given
    const lines = readExampleLines(path.join(resPath(), examplePath))
      .map((line: string) => (isEspecieLine(line) ? replaceLineRange(line, range, especie) : line))
    const cnabFile = CnabFile.fromLines(lines)

    // When
    const result = cnabFile.validate(true)

    // Then
    expect(result.isValid).toBe(false)
    expect(result.errors.length).toBeGreaterThan(0)
    for (const error of result.errors) {
      expect(error).toMatchObject({ fieldKey: 'especie_do_titulo', range })
    }
    expect(() => cnabFile.read()).toThrow(CnabInvalidFileException)
  })

  it.each([
    ['bradesco/cnab400/bradesco_cnab_400.txt', (line: string): boolean => line[0] == '1', [66, 66], 0],
    ['caixa/cnab240/caixa_cnab_240.txt', (line: string): boolean => line[7] == '3' && line[13] == 'R', [66, 66], 0],
    ['itau/cnab240/itau_cnab_240.txt', (line: string): boolean => line[7] == '3' && line[13] == 'R', [66, 66], 1],
    ['itau/cnab400/ITAU_cnab_400.REM', (line: string): boolean => line[0] == '2', [2, 2], 0],
    ['sicoob/cnab240/sicoob_cnab_240.txt', (line: string): boolean => line[7] == '3' && line[13] == 'R', [66, 66], 0]
  ] as Array<[string, (line: string) => boolean, [number, number], number]>)('given document file %s with codigo de multa 0 when reading then resolves it as isento', (examplePath: string, isMultaLine: (line: string) => boolean, range: [number, number], boletoIndex: number): void => {
    // Given
    const lines = readExampleLines(path.join(resPath(), examplePath))
      .map((line: string) => (isMultaLine(line) ? replaceLineRange(line, range, '0') : line))
    const cnabFile = CnabFile.fromLines(lines)

    // When
    const boleto = cnabFile.read().boletos[boletoIndex]

    // Then
    expect(boleto.fields.codigo_de_multa).toBe('0')
    expect(getTipoDeMulta(cnabFile.bank, cnabFile.format, boleto.fields.codigo_de_multa as string)).toBe(CnabTipoDeMulta.ISENTO)
  })
})
