import { describe, it, expect } from '@jest/globals'
import * as fs from 'fs'
import * as path from 'path'
import { CnabBoleto } from '@cnab/type/cnab'
import { CnabFile } from '@cnab/type/cnab-file'
import { CnabInvalidFileException } from '@cnab/exception/cnab-exception'
import { CnabGenericFieldError, CnabInvalidLineSizeError, CnabInvalidRecordTypeError } from '@cnab/type/cnab-validation-error'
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
import * as BancoDoBrasil240 from '@cnab/bank/banco-do-brasil/cnab/cnab240/field/fields'
import * as BancoDoBrasil400 from '@cnab/bank/banco-do-brasil/cnab/cnab400/field/fields'
import { ComandoBoletoField as BancoDoBrasil400ComandoBoletoField } from '@cnab/bank/banco-do-brasil/cnab/cnab400/field/comando-boleto-field'
import * as Cnab240 from '@cnab/field/cnab240/fields'
import * as Cnab400 from '@cnab/field/cnab400/fields'
import * as Bradesco240 from '@cnab/bank/bradesco/cnab/cnab240/field/fields'
import * as Bradesco400 from '@cnab/bank/bradesco/cnab/cnab400/field/fields'
import * as Caixa400 from '@cnab/bank/caixa/cnab/cnab400/field/fields'
import * as Santander400 from '@cnab/bank/santander/cnab/cnab400/field/fields'
import * as Sicredi400 from '@cnab/bank/sicredi/cnab/cnab400/field/fields'
import { getFieldRange, readExampleLines, replaceLineRange, resPath } from '@test/test-utils'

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

function bancoDoBrasil240WithJurosAndMultaStub(especie: string, juros: string, multa: string): string[] {
  const lines = readExampleLines(path.join(resPath(), 'banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt'))
  const segmentoPIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoP(line))
  const segmentoRIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoR(line))
  lines[segmentoPIndex] = replaceLineRange(lines[segmentoPIndex], [107, 108], especie)
  lines[segmentoPIndex] = replaceLineRange(lines[segmentoPIndex], [127, 141], juros)
  lines[segmentoRIndex] = replaceLineRange(lines[segmentoRIndex], [75, 89], multa)
  return lines
}

function bancoDoBrasil400WithJurosAndMultaStub(especie: string, juros: string, multa: string): string[] {
  const lines = readExampleLines(path.join(resPath(), 'banco-do-brasil/cnab400/banco_do_brasil_cnab_400.REM'))
  const registro7Index = lines.findIndex(line => Cnab400LineTypeChecker.isRegistro(line, '7'))
  const registro5Index = lines.findIndex(line => Cnab400LineTypeChecker.isRegistro(line, '5', '99'))
  lines[registro7Index] = replaceLineRange(lines[registro7Index], [148, 149], especie)
  lines[registro7Index] = replaceLineRange(lines[registro7Index], [161, 173], juros)
  lines[registro5Index] = replaceLineRange(lines[registro5Index], [11, 22], multa)
  return lines
}

function bancoDoBrasil240WithDescontosStub(especie: string, valorDeDesconto1: string, valorDeDesconto2: string): string[] {
  const lines = readExampleLines(path.join(resPath(), 'banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt'))
  const segmentoPIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoP(line))
  const segmentoRIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoR(line))
  lines[segmentoPIndex] = replaceLineRange(lines[segmentoPIndex], getFieldRange(BancoDoBrasil240.EspecieDoTituloBoletoField), especie)
  lines[segmentoPIndex] = replaceLineRange(lines[segmentoPIndex], getFieldRange(BancoDoBrasil240.ValorDeDesconto1BoletoField), valorDeDesconto1)
  lines[segmentoRIndex] = replaceLineRange(lines[segmentoRIndex], getFieldRange(BancoDoBrasil240.ValorDeDesconto2BoletoField), valorDeDesconto2)
  return lines
}

function bancoDoBrasil400WithDescontosStub(especie: string, valorDeDesconto1: string, valorDeDesconto2: string): string[] {
  const lines = readExampleLines(path.join(resPath(), 'banco-do-brasil/cnab400/banco_do_brasil_cnab_400.REM'))
  const registro7Index = lines.findIndex(line => Cnab400LineTypeChecker.isRegistro(line, '7'))
  lines[registro7Index] = replaceLineRange(lines[registro7Index], getFieldRange(BancoDoBrasil400.EspecieDoTituloBoletoField), especie)
  lines[registro7Index] = replaceLineRange(lines[registro7Index], getFieldRange(BancoDoBrasil400.ValorDeDesconto1BoletoField), valorDeDesconto1)
  const registro5Descontos = replaceLineRange('507' + ' '.repeat(397), getFieldRange(BancoDoBrasil400.ValorDeDesconto2BoletoField), valorDeDesconto2)
  lines.splice(registro7Index + 1, 0, registro5Descontos)
  return lines
}

function bancoDoBrasil400WithRegistro7Stub(comando: string, descontoPositions: string): string[] {
  const lines = readExampleLines(path.join(resPath(), 'banco-do-brasil/cnab400/banco_do_brasil_cnab_400.REM'))
  const registro7Index = lines.findIndex(line => Cnab400LineTypeChecker.isRegistro(line, '7'))
  lines[registro7Index] = replaceLineRange(lines[registro7Index], getFieldRange(BancoDoBrasil400ComandoBoletoField), comando)
  lines[registro7Index] = replaceLineRange(lines[registro7Index], [174, 192], descontoPositions)
  return lines
}

function bancoDoBrasil240WithCodigosDeDescontoStub(codigoDeDesconto1: string, codigoDeDesconto2: string, codigoDeDesconto3: string): string[] {
  const lines = readExampleLines(path.join(resPath(), 'banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt'))
  const segmentoPIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoP(line))
  const segmentoRIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoR(line))
  lines[segmentoPIndex] = replaceLineRange(lines[segmentoPIndex], getFieldRange(BancoDoBrasil240.CodigoDeDesconto1BoletoField), codigoDeDesconto1)
  lines[segmentoRIndex] = replaceLineRange(lines[segmentoRIndex], getFieldRange(BancoDoBrasil240.CodigoDeDesconto2BoletoField), codigoDeDesconto2)
  lines[segmentoRIndex] = replaceLineRange(lines[segmentoRIndex], getFieldRange(BancoDoBrasil240.CodigoDeDesconto3BoletoField), codigoDeDesconto3)
  return lines
}

function cnab240WithDesconto1Stub(examplePath: string, dataDeDesconto: string, valorDeDesconto: string): string[] {
  const lines = readExampleLines(path.join(resPath(), examplePath))
  const segmentoPIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoP(line))
  lines[segmentoPIndex] = replaceLineRange(lines[segmentoPIndex], getFieldRange(Cnab240.DataDeDesconto1BoletoField), dataDeDesconto)
  lines[segmentoPIndex] = replaceLineRange(lines[segmentoPIndex], getFieldRange(Cnab240.ValorDeDesconto1BoletoField), valorDeDesconto)
  return lines
}

function cnab400WithDesconto1Stub(examplePath: string, dataDeDesconto: string, valorDeDesconto: string): string[] {
  const lines = readExampleLines(path.join(resPath(), examplePath))
  const registro1Index = lines.findIndex(line => Cnab400LineTypeChecker.isRegistro(line, '1'))
  lines[registro1Index] = replaceLineRange(lines[registro1Index], getFieldRange(Cnab400.DataDeDesconto1BoletoField), dataDeDesconto)
  lines[registro1Index] = replaceLineRange(lines[registro1Index], getFieldRange(Cnab400.ValorDeDesconto1BoletoField), valorDeDesconto)
  return lines
}

function cnab240WithDescontos2E3Stub(examplePath: string, dataDeDesconto2: string, valorDeDesconto2: string, dataDeDesconto3: string, valorDeDesconto3: string): string[] {
  const lines = readExampleLines(path.join(resPath(), examplePath))
  const segmentoRIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoR(line))
  lines[segmentoRIndex] = replaceLineRange(lines[segmentoRIndex], getFieldRange(Cnab240.DataDeDesconto2BoletoField), dataDeDesconto2)
  lines[segmentoRIndex] = replaceLineRange(lines[segmentoRIndex], getFieldRange(Cnab240.ValorDeDesconto2BoletoField), valorDeDesconto2)
  lines[segmentoRIndex] = replaceLineRange(lines[segmentoRIndex], getFieldRange(Cnab240.DataDeDesconto3BoletoField), dataDeDesconto3)
  lines[segmentoRIndex] = replaceLineRange(lines[segmentoRIndex], getFieldRange(Cnab240.ValorDeDesconto3BoletoField), valorDeDesconto3)
  return lines
}

function santander400WithDesconto2Stub(dataDeDesconto2: string, valorDeDesconto2: string): string[] {
  const lines = readExampleLines(path.join(resPath(), 'santander/cnab400/santander_cnab_400.REM'))
  const registro1Index = lines.findIndex(line => Cnab400LineTypeChecker.isRegistro(line, '1'))
  lines[registro1Index] = replaceLineRange(lines[registro1Index], getFieldRange(Santander400.DataDeDesconto2BoletoField), dataDeDesconto2)
  lines[registro1Index] = replaceLineRange(lines[registro1Index], getFieldRange(Santander400.ValorDeDesconto2BoletoField), valorDeDesconto2)
  return lines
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

  it.each(cnab240ExamplePaths)('given document file %s with a trailer that is not a file trailer when validating then rejects the trailer', (examplePath: string): void => {
    // Given
    const lines = readExampleLines(path.join(resPath(), examplePath))
    const trailerIndex = lines.length - 1
    lines[trailerIndex] = replaceLineRange(lines[trailerIndex], [8, 8], '5')
    const cnabFile = CnabFile.fromLines(lines)

    // When
    const result = cnabFile.validate(true)

    // Then
    expect(result).toEqual({
      isValid: false,
      errors: [new CnabInvalidRecordTypeError({ lineNumber: trailerIndex, expectedRecordType: '9', actualRecordType: '5' })]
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

  const isSegmentoP = (line: string): boolean => Cnab240LineTypeChecker.isSegmentoP(line)
  const isRegistro1 = (line: string): boolean => Cnab400LineTypeChecker.isRegistro(line, '1')

  it.each([
    {
      bank: 'santander cnab240',
      examplePath: 'santander/cnab240/santander_cnab_240.txt',
      isCodeLine: isSegmentoP,
      range: [118, 118] as [number, number],
      codigo: '4'
    },
    {
      bank: 'sicredi cnab400',
      examplePath: 'sicredi/cnab400/sicredi_cnab_400.REM',
      isCodeLine: isRegistro1,
      range: [19, 19] as [number, number],
      codigo: 'C'
    }
  ])('given $bank file with codigo de juros $codigo when validating then accepts the code from its bank table', ({ examplePath, isCodeLine, range, codigo }): void => {
    // Given
    const lines = readExampleLines(path.join(resPath(), examplePath))
    const codeLineIndex = lines.findIndex(isCodeLine)
    lines[codeLineIndex] = replaceLineRange(lines[codeLineIndex], range, codigo)
    const cnabFile = CnabFile.fromLines(lines)

    // When
    const result = cnabFile.validate(true)
    const boleto = cnabFile.read().boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.codigo_de_juros).toBe(codigo)
  })

  it.each([
    {
      bank: 'banco do brasil cnab240',
      examplePath: 'banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt',
      isCodeLine: isSegmentoP,
      range: [118, 118] as [number, number],
      codigo: '4'
    },
    {
      bank: 'caixa cnab400',
      examplePath: 'caixa/cnab400/caixa_cnab_400.REM',
      isCodeLine: isRegistro1,
      range: [77, 77] as [number, number],
      codigo: 'C'
    }
  ])('given $bank file with codigo de juros $codigo when validating then rejects the code missing from its bank table', ({ examplePath, isCodeLine, range, codigo }): void => {
    // Given
    const lines = readExampleLines(path.join(resPath(), examplePath))
    const codeLineIndex = lines.findIndex(isCodeLine)
    lines[codeLineIndex] = replaceLineRange(lines[codeLineIndex], range, codigo)
    const cnabFile = CnabFile.fromLines(lines)

    // When
    const result = cnabFile.validate(true)

    // Then
    expect(result).toEqual({
      isValid: false,
      errors: [
        new CnabGenericFieldError({
          message: `Campo código de juros inválido: código ${codigo} não existe na tabela do banco`,
          lineNumber: codeLineIndex,
          fieldKey: 'codigo_de_juros',
          range
        })
      ]
    })
    expect(() => cnabFile.read()).toThrow(CnabInvalidFileException)
  })

  it.each([
    {
      bank: 'banco do brasil cnab240',
      examplePath: 'banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt'
    },
    {
      bank: 'bradesco cnab240',
      examplePath: 'bradesco/cnab240/bradesco_cnab_240.txt'
    },
    {
      bank: 'caixa cnab240',
      examplePath: 'caixa/cnab240/caixa_cnab_240.txt'
    },
    {
      bank: 'santander cnab240',
      examplePath: 'santander/cnab240/santander_cnab_240.txt'
    },
    {
      bank: 'sicoob cnab240',
      examplePath: 'sicoob/cnab240/sicoob_cnab_240.txt'
    },
    {
      bank: 'sicredi cnab240',
      examplePath: 'sicredi/cnab240/sicredi_cnab_240.txt'
    }
  ])('given $bank file with a percentual desconto 1 when reading then reads the codigo, data and valor of the desconto', ({ examplePath }): void => {
    // Given
    const codigoPercentual = '2'
    const dataDeDesconto = '10122026'
    const valorDeDesconto = '000000000001550'
    const lines = cnab240WithDesconto1Stub(examplePath, dataDeDesconto, valorDeDesconto)
    const segmentoPIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoP(line))
    lines[segmentoPIndex] = replaceLineRange(lines[segmentoPIndex], getFieldRange(Cnab240.CodigoDeDesconto1BoletoField), codigoPercentual)
    const cnabFile = CnabFile.fromLines(lines)

    // When
    const result = cnabFile.validate(true)
    const boleto = cnabFile.read().boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.codigo_de_desconto_1).toBe(codigoPercentual)
    expect(boleto.fields.data_de_desconto_1).toEqual(new Date(2026, 11, 10))
    expect(boleto.fields.valor_de_desconto_1).toBe(15.5)
    expect(getTipoDeDesconto(cnabFile.bank, cnabFile.format, codigoPercentual)).toBe(CnabTipoDeDesconto.PERCENTUAL)
  })

  it('given itau cnab240 file, which has no codigo de desconto, with a desconto 1 when reading then reads the data and valor and resolves the tipo as valor fixo', (): void => {
    // Given
    const dataDeDesconto = '10122026'
    const valorDeDesconto = '000000000001550'
    const cnabFile = CnabFile.fromLines(cnab240WithDesconto1Stub('itau/cnab240/itau_cnab_240.txt', dataDeDesconto, valorDeDesconto))

    // When
    const result = cnabFile.validate(true)
    const boleto = cnabFile.read().boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields).not.toHaveProperty('codigo_de_desconto_1')
    expect(boleto.fields.data_de_desconto_1).toEqual(new Date(2026, 11, 10))
    expect(boleto.fields.valor_de_desconto_1).toBe(15.5)
    expect(getTipoDeDesconto(cnabFile.bank, cnabFile.format, null)).toBe(CnabTipoDeDesconto.VALOR_FIXO)
  })

  it.each([
    {
      bank: 'bradesco cnab400',
      examplePath: 'bradesco/cnab400/bradesco_cnab_400.txt'
    },
    {
      bank: 'itau cnab400',
      examplePath: 'itau/cnab400/ITAU_cnab_400.REM'
    },
    {
      bank: 'santander cnab400',
      examplePath: 'santander/cnab400/santander_cnab_400.REM'
    },
    {
      bank: 'sicoob cnab400',
      examplePath: 'sicoob/cnab400/sicoob_cnab_400.REM'
    }
  ])('given $bank file with a desconto 1 without codigo de desconto when reading then reads the data and valor and resolves the tipo as valor fixo', ({ examplePath }): void => {
    // Given
    const dataDeDesconto = '101226'
    const valorDeDesconto = '0000000001550'
    const cnabFile = CnabFile.fromLines(cnab400WithDesconto1Stub(examplePath, dataDeDesconto, valorDeDesconto))

    // When
    const result = cnabFile.validate(true)
    const boleto = cnabFile.read().boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields).not.toHaveProperty('codigo_de_desconto_1')
    expect(boleto.fields.data_de_desconto_1).toEqual(new Date(2026, 11, 10))
    expect(boleto.fields.valor_de_desconto_1).toBe(15.5)
    expect(getTipoDeDesconto(cnabFile.bank, cnabFile.format, null)).toBe(CnabTipoDeDesconto.VALOR_FIXO)
  })

  it.each([
    {
      bank: 'caixa cnab400',
      examplePath: 'caixa/cnab400/caixa_cnab_400.REM',
      codigoRange: getFieldRange(Caixa400.CodigoDeDesconto1BoletoField),
      codigoPercentual: '2'
    },
    {
      bank: 'sicredi cnab400',
      examplePath: 'sicredi/cnab400/sicredi_cnab_400.REM',
      codigoRange: getFieldRange(Sicredi400.CodigoDeDesconto1BoletoField),
      codigoPercentual: 'B'
    }
  ])('given $bank file with a percentual desconto 1 when reading then reads the codigo, data and valor of the desconto', ({ examplePath, codigoRange, codigoPercentual }): void => {
    // Given
    const dataDeDesconto = '101226'
    const valorDeDesconto = '0000000001550'
    const lines = cnab400WithDesconto1Stub(examplePath, dataDeDesconto, valorDeDesconto)
    const registro1Index = lines.findIndex(line => Cnab400LineTypeChecker.isRegistro(line, '1'))
    lines[registro1Index] = replaceLineRange(lines[registro1Index], codigoRange, codigoPercentual)
    const cnabFile = CnabFile.fromLines(lines)

    // When
    const result = cnabFile.validate(true)
    const boleto = cnabFile.read().boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.codigo_de_desconto_1).toBe(codigoPercentual)
    expect(boleto.fields.data_de_desconto_1).toEqual(new Date(2026, 11, 10))
    expect(boleto.fields.valor_de_desconto_1).toBe(15.5)
    expect(getTipoDeDesconto(cnabFile.bank, cnabFile.format, codigoPercentual)).toBe(CnabTipoDeDesconto.PERCENTUAL)
  })

  it.each([
    {
      bank: 'bradesco cnab240',
      examplePath: 'bradesco/cnab240/bradesco_cnab_240.txt'
    },
    {
      bank: 'caixa cnab240',
      examplePath: 'caixa/cnab240/caixa_cnab_240.txt'
    },
    {
      bank: 'santander cnab240',
      examplePath: 'santander/cnab240/santander_cnab_240.txt'
    },
    {
      bank: 'sicoob cnab240',
      examplePath: 'sicoob/cnab240/sicoob_cnab_240.txt'
    },
    {
      bank: 'sicredi cnab240',
      examplePath: 'sicredi/cnab240/sicredi_cnab_240.txt'
    }
  ])('given $bank file with descontos 2 and 3 in the segment R when reading with CNAB_DESCONTOS_2_E_3_FIELDS then reads the codigo, data and valor of both descontos', ({ examplePath }): void => {
    // Given
    const codigoDeDesconto2 = '1'
    const codigoDeDesconto3 = '2'
    const dataDeDesconto2 = '10122026'
    const valorDeDesconto2 = '000000000001550'
    const dataDeDesconto3 = '12122026'
    const valorDeDesconto3 = '000000000000300'
    const lines = cnab240WithDescontos2E3Stub(examplePath, dataDeDesconto2, valorDeDesconto2, dataDeDesconto3, valorDeDesconto3)
    const segmentoRIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoR(line))
    lines[segmentoRIndex] = replaceLineRange(lines[segmentoRIndex], getFieldRange(Cnab240.CodigoDeDesconto2BoletoField), codigoDeDesconto2)
    lines[segmentoRIndex] = replaceLineRange(lines[segmentoRIndex], getFieldRange(Cnab240.CodigoDeDesconto3BoletoField), codigoDeDesconto3)
    const cnabFile = CnabFile.fromLines(lines)

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)
    const boleto = cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS).boletos[0]
    const boletoWithoutExtraFields = cnabFile.read().boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.codigo_de_desconto_2).toBe(codigoDeDesconto2)
    expect(boleto.fields.data_de_desconto_2).toEqual(new Date(2026, 11, 10))
    expect(boleto.fields.valor_de_desconto_2).toBe(15.5)
    expect(boleto.fields.codigo_de_desconto_3).toBe(codigoDeDesconto3)
    expect(boleto.fields.data_de_desconto_3).toEqual(new Date(2026, 11, 12))
    expect(boleto.fields.valor_de_desconto_3).toBe(3)
    expect(boletoWithoutExtraFields.fields).not.toHaveProperty('valor_de_desconto_2')
  })

  it('given itau cnab240 file, which has no codigo de desconto, with descontos 2 and 3 in the segment R when reading with CNAB_DESCONTOS_2_E_3_FIELDS then reads the data and valor of both descontos', (): void => {
    // Given
    const dataDeDesconto2 = '10122026'
    const valorDeDesconto2 = '000000000001550'
    const dataDeDesconto3 = '12122026'
    const valorDeDesconto3 = '000000000000300'
    const cnabFile = CnabFile.fromLines(cnab240WithDescontos2E3Stub('itau/cnab240/itau_cnab_240.txt', dataDeDesconto2, valorDeDesconto2, dataDeDesconto3, valorDeDesconto3))

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)
    const boletoWithSegmentoR = cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS).boletos[1]
    const boletoWithSegmentoRWithoutExtraFields = cnabFile.read().boletos[1]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boletoWithSegmentoR.fields.data_de_desconto_2).toEqual(new Date(2026, 11, 10))
    expect(boletoWithSegmentoR.fields.valor_de_desconto_2).toBe(15.5)
    expect(boletoWithSegmentoR.fields.data_de_desconto_3).toEqual(new Date(2026, 11, 12))
    expect(boletoWithSegmentoR.fields.valor_de_desconto_3).toBe(3)
    expect(boletoWithSegmentoRWithoutExtraFields.fields).not.toHaveProperty('valor_de_desconto_2')
  })

  it('given bradesco cnab400 file with descontos 2 and 3 in the registro 2 when reading with CNAB_DESCONTOS_2_E_3_FIELDS then reads the data and valor of both descontos', (): void => {
    // Given
    const dataDeDesconto2 = '101226'
    const valorDeDesconto2 = '0000000001550'
    const dataDeDesconto3 = '121226'
    const valorDeDesconto3 = '0000000000300'
    const lines = readExampleLines(path.join(resPath(), 'bradesco/cnab400/bradesco_cnab_400.txt'))
    const registro2Index = lines.findIndex(line => Cnab400LineTypeChecker.isRegistro(line, '2'))
    lines[registro2Index] = replaceLineRange(lines[registro2Index], getFieldRange(Bradesco400.DataDeDesconto2BoletoField), dataDeDesconto2)
    lines[registro2Index] = replaceLineRange(lines[registro2Index], getFieldRange(Bradesco400.ValorDeDesconto2BoletoField), valorDeDesconto2)
    lines[registro2Index] = replaceLineRange(lines[registro2Index], getFieldRange(Bradesco400.DataDeDesconto3BoletoField), dataDeDesconto3)
    lines[registro2Index] = replaceLineRange(lines[registro2Index], getFieldRange(Bradesco400.ValorDeDesconto3BoletoField), valorDeDesconto3)
    const cnabFile = CnabFile.fromLines(lines)

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)
    const boleto = cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS).boletos[0]
    const boletoWithoutExtraFields = cnabFile.read().boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.data_de_desconto_2).toEqual(new Date(2026, 11, 10))
    expect(boleto.fields.valor_de_desconto_2).toBe(15.5)
    expect(boleto.fields.data_de_desconto_3).toEqual(new Date(2026, 11, 12))
    expect(boleto.fields.valor_de_desconto_3).toBe(3)
    expect(boletoWithoutExtraFields.fields).not.toHaveProperty('valor_de_desconto_2')
  })

  it('given sicredi cnab400 file with descontos 2 and 3 in a registro 7 when reading with CNAB_DESCONTOS_2_E_3_FIELDS then reads the data and valor of both descontos', (): void => {
    // Given
    const dataDeDesconto2 = '101226'
    const valorDeDesconto2 = '0000000001550'
    const dataDeDesconto3 = '121226'
    const valorDeDesconto3 = '0000000000300'
    let registro7Descontos = '7' + ' '.repeat(399)
    registro7Descontos = replaceLineRange(registro7Descontos, getFieldRange(Sicredi400.DataDeDesconto2BoletoField), dataDeDesconto2)
    registro7Descontos = replaceLineRange(registro7Descontos, getFieldRange(Sicredi400.ValorDeDesconto2BoletoField), valorDeDesconto2)
    registro7Descontos = replaceLineRange(registro7Descontos, getFieldRange(Sicredi400.DataDeDesconto3BoletoField), dataDeDesconto3)
    registro7Descontos = replaceLineRange(registro7Descontos, getFieldRange(Sicredi400.ValorDeDesconto3BoletoField), valorDeDesconto3)
    const lines = readExampleLines(path.join(resPath(), 'sicredi/cnab400/sicredi_cnab_400.REM'))
    const registro1Index = lines.findIndex(line => Cnab400LineTypeChecker.isRegistro(line, '1'))
    lines.splice(registro1Index + 1, 0, registro7Descontos)
    const cnabFile = CnabFile.fromLines(lines)

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)
    const boleto = cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS).boletos[0]
    const boletoWithoutExtraFields = cnabFile.read().boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.data_de_desconto_2).toEqual(new Date(2026, 11, 10))
    expect(boleto.fields.valor_de_desconto_2).toBe(15.5)
    expect(boleto.fields.data_de_desconto_3).toEqual(new Date(2026, 11, 12))
    expect(boleto.fields.valor_de_desconto_3).toBe(3)
    expect(boletoWithoutExtraFields.fields).not.toHaveProperty('valor_de_desconto_2')
  })

  it.each([
    {
      instrucao: 'primeira',
      instrucaoRange: [157, 158] as [number, number]
    },
    {
      instrucao: 'segunda',
      instrucaoRange: [159, 160] as [number, number]
    }
  ])('given itau cnab400 file with instrução 30 (desconto por dia) as its $instrucao instrução de cobrança when reading then reads codigo de desconto 30 and resolves the tipo as valor por antecipação', ({ instrucaoRange }): void => {
    // Given
    const descontoPorDia = '30'
    const dataDeDesconto = '101226'
    const valorPorDia = '0000000001550'
    const lines = cnab400WithDesconto1Stub('itau/cnab400/ITAU_cnab_400.REM', dataDeDesconto, valorPorDia)
    const registro1Index = lines.findIndex(line => Cnab400LineTypeChecker.isRegistro(line, '1'))
    lines[registro1Index] = replaceLineRange(lines[registro1Index], instrucaoRange, descontoPorDia)
    const cnabFile = CnabFile.fromLines(lines)

    // When
    const result = cnabFile.validate(true)
    const boleto = cnabFile.read().boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.codigo_de_desconto_1).toBe(descontoPorDia)
    expect(boleto.fields.data_de_desconto_1).toEqual(new Date(2026, 11, 10))
    expect(boleto.fields.valor_de_desconto_1).toBe(15.5)
    expect(getTipoDeDesconto(cnabFile.bank, cnabFile.format, descontoPorDia)).toBe(CnabTipoDeDesconto.VALOR_POR_ANTECIPACAO)
  })

  it.each([
    {
      bank: 'bradesco cnab240',
      examplePath: 'bradesco/cnab240/bradesco_cnab_240.txt',
      isCodeLine: isSegmentoP,
      codigoField: Bradesco240.CodigoDeDesconto1BoletoField,
      codigo: '5'
    },
    {
      bank: 'caixa cnab400',
      examplePath: 'caixa/cnab400/caixa_cnab_400.REM',
      isCodeLine: isRegistro1,
      codigoField: Caixa400.CodigoDeDesconto1BoletoField,
      codigo: '3'
    }
  ])('given $bank file with codigo de desconto $codigo when validating then accepts the code from its bank table', ({ examplePath, isCodeLine, codigoField, codigo }): void => {
    // Given
    const range = getFieldRange(codigoField)
    const lines = readExampleLines(path.join(resPath(), examplePath))
    const codeLineIndex = lines.findIndex(isCodeLine)
    lines[codeLineIndex] = replaceLineRange(lines[codeLineIndex], range, codigo)
    const cnabFile = CnabFile.fromLines(lines)

    // When
    const result = cnabFile.validate(true)
    const boleto = cnabFile.read().boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.codigo_de_desconto_1).toBe(codigo)
  })

  it.each([
    {
      bank: 'banco do brasil cnab240',
      examplePath: 'banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt',
      isCodeLine: isSegmentoP,
      codigoField: BancoDoBrasil240.CodigoDeDesconto1BoletoField,
      codigo: '5'
    },
    {
      bank: 'sicredi cnab400',
      examplePath: 'sicredi/cnab400/sicredi_cnab_400.REM',
      isCodeLine: isRegistro1,
      codigoField: Sicredi400.CodigoDeDesconto1BoletoField,
      codigo: '3'
    }
  ])('given $bank file with codigo de desconto $codigo when validating then rejects the code missing from its bank table', ({ examplePath, isCodeLine, codigoField, codigo }): void => {
    // Given
    const range = getFieldRange(codigoField)
    const lines = readExampleLines(path.join(resPath(), examplePath))
    const codeLineIndex = lines.findIndex(isCodeLine)
    lines[codeLineIndex] = replaceLineRange(lines[codeLineIndex], range, codigo)
    const cnabFile = CnabFile.fromLines(lines)

    // When
    const result = cnabFile.validate(true)

    // Then
    expect(result).toEqual({
      isValid: false,
      errors: [
        new CnabGenericFieldError({
          message: `Campo código de desconto inválido: código ${codigo} não existe na tabela do banco`,
          lineNumber: codeLineIndex,
          fieldKey: 'codigo_de_desconto_1',
          range
        })
      ]
    })
    expect(() => cnabFile.read()).toThrow(CnabInvalidFileException)
  })

  it.each([
    {
      comando: '01',
      descricao: 'registro de títulos'
    },
    {
      comando: '31',
      descricao: 'conceder desconto'
    },
    {
      comando: '33',
      descricao: 'retificar dados da concessão de desconto'
    },
    {
      comando: '34',
      descricao: 'alterar data para concessão de desconto'
    }
  ])('given banco do brasil cnab400 file with comando $comando ($descricao) and a desconto 1 when reading then reads the data and valor of the desconto as valor fixo', ({ comando }): void => {
    // Given
    const dataDeDesconto = '101226'
    const valorDeDesconto = '0000000001550'
    const cnabFile = CnabFile.fromLines(bancoDoBrasil400WithRegistro7Stub(comando, dataDeDesconto + valorDeDesconto))

    // When
    const result = cnabFile.validate(true)
    const boleto = cnabFile.read().boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields).not.toHaveProperty('codigo_de_desconto_1')
    expect(boleto.fields.data_de_desconto_1).toEqual(new Date(2026, 11, 10))
    expect(boleto.fields.valor_de_desconto_1).toBe(15.5)
    expect(getTipoDeDesconto(cnabFile.bank, cnabFile.format, null)).toBe(CnabTipoDeDesconto.VALOR_FIXO)
  })

  it('given banco do brasil cnab400 file with desconto 1 dated 777777 when reading then reads a desconto per day of antecipação without data', (): void => {
    // Given
    const comandoDeRegistro = '01'
    const dataDoDescontoPorDia = '777777'
    const valorPorDia = '0000000000150'
    const cnabFile = CnabFile.fromLines(bancoDoBrasil400WithRegistro7Stub(comandoDeRegistro, dataDoDescontoPorDia + valorPorDia))

    // When
    const result = cnabFile.validate(true)
    const boleto = cnabFile.read().boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.codigo_de_desconto_1).toBe('777777')
    expect(boleto.fields).not.toHaveProperty('data_de_desconto_1')
    expect(boleto.fields.valor_de_desconto_1).toBe(1.5)
    expect(getTipoDeDesconto(cnabFile.bank, cnabFile.format, '777777')).toBe(CnabTipoDeDesconto.VALOR_POR_ANTECIPACAO)
  })

  it('given banco do brasil cnab400 file with comando 35 (cobrar multa) when reading then ignores the multa held in the desconto positions', (): void => {
    // Given
    const comandoDeMulta = '35'
    const codigoDeMulta = '1'
    const dataDeMulta = '101226'
    const valorDeMulta = '000000001550'
    const cnabFile = CnabFile.fromLines(bancoDoBrasil400WithRegistro7Stub(comandoDeMulta, codigoDeMulta + dataDeMulta + valorDeMulta))

    // When
    const result = cnabFile.validate(true)
    const boleto = cnabFile.read().boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields).not.toHaveProperty('codigo_de_desconto_1')
    expect(boleto.fields).not.toHaveProperty('data_de_desconto_1')
    expect(boleto.fields).not.toHaveProperty('valor_de_desconto_1')
  })

  it('given banco do brasil cnab400 file with comando 01 in the Vendor modalidade when reading then does not read the operação data held in the desconto positions as desconto', (): void => {
    // Given
    const modalidadeVendor = '08VDR'
    const comandoDeRegistro = '01'
    const dataDaOperacao = '101226'
    const taxasDaOperacao = '0150002500100'
    const lines = bancoDoBrasil400WithRegistro7Stub(comandoDeRegistro, dataDaOperacao + taxasDaOperacao)
    const registro7Index = lines.findIndex(line => Cnab400LineTypeChecker.isRegistro(line, '7'))
    lines[registro7Index] = replaceLineRange(lines[registro7Index], [102, 106], modalidadeVendor)
    const cnabFile = CnabFile.fromLines(lines)

    // When
    const result = cnabFile.validate(true)
    const boleto = cnabFile.read().boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields).not.toHaveProperty('codigo_de_desconto_1')
    expect(boleto.fields).not.toHaveProperty('data_de_desconto_1')
    expect(boleto.fields).not.toHaveProperty('valor_de_desconto_1')
  })

  it('given banco do brasil cnab240 file with descontos 2 and 3 in the segment R when reading with CNAB_DESCONTOS_2_E_3_FIELDS then reads both descontos', (): void => {
    // Given
    const codigoValorFixo = '1'
    const dataDeDesconto2 = '10122026'
    const valorDeDesconto2 = '000000000001550'
    const dataDeDesconto3 = '12122026'
    const valorDeDesconto3 = '000000000000300'
    const lines = readExampleLines(path.join(resPath(), 'banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt'))
    const segmentoPIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoP(line))
    const segmentoRIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoR(line))
    lines[segmentoPIndex] = replaceLineRange(lines[segmentoPIndex], getFieldRange(BancoDoBrasil240.CodigoDeDesconto1BoletoField), codigoValorFixo)
    lines[segmentoRIndex] = replaceLineRange(lines[segmentoRIndex], getFieldRange(BancoDoBrasil240.CodigoDeDesconto2BoletoField), codigoValorFixo)
    lines[segmentoRIndex] = replaceLineRange(lines[segmentoRIndex], getFieldRange(BancoDoBrasil240.DataDeDesconto2BoletoField), dataDeDesconto2)
    lines[segmentoRIndex] = replaceLineRange(lines[segmentoRIndex], getFieldRange(BancoDoBrasil240.ValorDeDesconto2BoletoField), valorDeDesconto2)
    lines[segmentoRIndex] = replaceLineRange(lines[segmentoRIndex], getFieldRange(BancoDoBrasil240.CodigoDeDesconto3BoletoField), codigoValorFixo)
    lines[segmentoRIndex] = replaceLineRange(lines[segmentoRIndex], getFieldRange(BancoDoBrasil240.DataDeDesconto3BoletoField), dataDeDesconto3)
    lines[segmentoRIndex] = replaceLineRange(lines[segmentoRIndex], getFieldRange(BancoDoBrasil240.ValorDeDesconto3BoletoField), valorDeDesconto3)
    const cnabFile = CnabFile.fromLines(lines)

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)
    const boleto = cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS).boletos[0]
    const boletoWithoutExtraFields = cnabFile.read().boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.codigo_de_desconto_2).toBe(codigoValorFixo)
    expect(boleto.fields.data_de_desconto_2).toEqual(new Date(2026, 11, 10))
    expect(boleto.fields.valor_de_desconto_2).toBe(15.5)
    expect(boleto.fields.codigo_de_desconto_3).toBe(codigoValorFixo)
    expect(boleto.fields.data_de_desconto_3).toEqual(new Date(2026, 11, 12))
    expect(boleto.fields.valor_de_desconto_3).toBe(3)
    expect(boletoWithoutExtraFields.fields).not.toHaveProperty('valor_de_desconto_2')
  })

  it('given santander cnab400 file with a dated desconto 2 in the registro 1 when reading with CNAB_DESCONTOS_2_E_3_FIELDS then reads the data and valor of the desconto 2', (): void => {
    // Given
    const dataDeDesconto2 = '101226'
    const valorDeDesconto2 = '0000000001550'
    const cnabFile = CnabFile.fromLines(santander400WithDesconto2Stub(dataDeDesconto2, valorDeDesconto2))

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)
    const boleto = cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS).boletos[0]
    const boletoWithoutExtraFields = cnabFile.read().boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.data_de_desconto_2).toEqual(new Date(2026, 11, 10))
    expect(boleto.fields.valor_de_desconto_2).toBe(15.5)
    expect(boletoWithoutExtraFields.fields).not.toHaveProperty('valor_de_desconto_2')
  })

  it('given santander cnab400 file with a valor at the desconto 2 positions and no data de desconto 2 when reading with CNAB_DESCONTOS_2_E_3_FIELDS then treats the valor as abatimento and does not read a desconto 2', (): void => {
    // Given
    const semData = '000000'
    const valorDoAbatimento = '0000000001550'
    const cnabFile = CnabFile.fromLines(santander400WithDesconto2Stub(semData, valorDoAbatimento))

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)
    const boleto = cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS).boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields).not.toHaveProperty('data_de_desconto_2')
    expect(boleto.fields).not.toHaveProperty('valor_de_desconto_2')
  })

  it('given banco do brasil cnab400 file with descontos 2 and 3 in a registro 5 of service type 07 when reading with CNAB_DESCONTOS_2_E_3_FIELDS then reads both descontos', (): void => {
    // Given
    const dataDeDesconto2 = '101226'
    const valorDeDesconto2 = '00000000000001550'
    const dataDeDesconto3 = '121226'
    const valorDeDesconto3 = '00000000000000300'
    let registro5Descontos = '507' + ' '.repeat(397)
    registro5Descontos = replaceLineRange(registro5Descontos, getFieldRange(BancoDoBrasil400.DataDeDesconto2BoletoField), dataDeDesconto2)
    registro5Descontos = replaceLineRange(registro5Descontos, getFieldRange(BancoDoBrasil400.ValorDeDesconto2BoletoField), valorDeDesconto2)
    registro5Descontos = replaceLineRange(registro5Descontos, getFieldRange(BancoDoBrasil400.DataDeDesconto3BoletoField), dataDeDesconto3)
    registro5Descontos = replaceLineRange(registro5Descontos, getFieldRange(BancoDoBrasil400.ValorDeDesconto3BoletoField), valorDeDesconto3)
    const lines = readExampleLines(path.join(resPath(), 'banco-do-brasil/cnab400/banco_do_brasil_cnab_400.REM'))
    const registro7Index = lines.findIndex(line => Cnab400LineTypeChecker.isRegistro(line, '7'))
    lines.splice(registro7Index + 1, 0, registro5Descontos)
    const cnabFile = CnabFile.fromLines(lines)

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)
    const boleto = cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS).boletos[0]
    const boletoWithoutExtraFields = cnabFile.read().boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.data_de_desconto_2).toEqual(new Date(2026, 11, 10))
    expect(boleto.fields.valor_de_desconto_2).toBe(15.5)
    expect(boleto.fields.data_de_desconto_3).toEqual(new Date(2026, 11, 12))
    expect(boleto.fields.valor_de_desconto_3).toBe(3)
    expect(boletoWithoutExtraFields.fields).not.toHaveProperty('valor_de_desconto_2')
  })

  it('given banco do brasil cnab240 file with a desconto 2 code other than the desconto 1 code when validating then rejects the desconto 2 code', (): void => {
    // Given
    const codigoDoDesconto1 = '1'
    const codigoDiferenteDoDesconto1 = '2'
    const semDesconto = '0'
    const lines = bancoDoBrasil240WithCodigosDeDescontoStub(codigoDoDesconto1, codigoDiferenteDoDesconto1, semDesconto)
    const segmentoRIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoR(line))
    const cnabFile = CnabFile.fromLines(lines)
    const expectedErrors = [
      new CnabGenericFieldError({
        message: 'Campo código de desconto inválido: código 2 diferente do código do primeiro desconto',
        lineNumber: segmentoRIndex,
        fieldKey: 'codigo_de_desconto_2',
        range: getFieldRange(BancoDoBrasil240.CodigoDeDesconto2BoletoField)
      })
    ]

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)

    // Then
    expect(result).toEqual({ isValid: false, errors: expectedErrors })
    expect(() => cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS)).toThrow(CnabInvalidFileException)
  })

  it('given banco do brasil cnab240 file with descontos 2 and 3 codes and no desconto 1 code when validating then rejects both codes', (): void => {
    // Given
    const semDesconto = '0'
    const codigoDosDescontos2E3 = '1'
    const lines = bancoDoBrasil240WithCodigosDeDescontoStub(semDesconto, codigoDosDescontos2E3, codigoDosDescontos2E3)
    const segmentoRIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoR(line))
    const cnabFile = CnabFile.fromLines(lines)
    const expectedErrors = [
      new CnabGenericFieldError({
        message: 'Campo código de desconto inválido: código 1 diferente do código do primeiro desconto',
        lineNumber: segmentoRIndex,
        fieldKey: 'codigo_de_desconto_2',
        range: getFieldRange(BancoDoBrasil240.CodigoDeDesconto2BoletoField)
      }),
      new CnabGenericFieldError({
        message: 'Campo código de desconto inválido: código 1 diferente do código do primeiro desconto',
        lineNumber: segmentoRIndex,
        fieldKey: 'codigo_de_desconto_3',
        range: getFieldRange(BancoDoBrasil240.CodigoDeDesconto3BoletoField)
      })
    ]

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)

    // Then
    expect(result).toEqual({ isValid: false, errors: expectedErrors })
    expect(() => cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS)).toThrow(CnabInvalidFileException)
  })

  it.each([
    ['31', 'valid', '000000000000203', '000000000000150'],
    ['31', 'invalid', 'A'.repeat(15), 'A'.repeat(15)],
    ['32', 'valid', '000000000000203', '000000000000150'],
    ['32', 'invalid', 'A'.repeat(15), 'A'.repeat(15)]
  ])('given banco do brasil cnab240 file with especie %s and %s juros and multa when validating and reading then ignores juros and multa', (especie: string, _: string, juros: string, multa: string): void => {
    // Given
    const cnabFile = CnabFile.fromLines(bancoDoBrasil240WithJurosAndMultaStub(especie, juros, multa))

    // When
    const result = cnabFile.validate(true)
    const boleto = cnabFile.read().boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.especie_do_titulo).toBe(especie)
    expect(boleto.fields).not.toHaveProperty('juros')
    expect(boleto.fields).not.toHaveProperty('multa')
  })

  it('given banco do brasil cnab240 file with especie 02 and valid juros and multa when validating and reading then reads juros and multa', (): void => {
    // Given
    const cnabFile = CnabFile.fromLines(bancoDoBrasil240WithJurosAndMultaStub('02', '000000000000203', '000000000000150'))

    // When
    const result = cnabFile.validate(true)
    const boleto = cnabFile.read().boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.juros).toBe(2.03)
    expect(boleto.fields.multa).toBe(1.5)
  })

  it('given banco do brasil cnab240 file with especie 02 and invalid juros and multa when validating then rejects the file with the juros and multa errors', (): void => {
    // Given
    const invalidJuros = 'A'.repeat(15)
    const invalidMulta = 'A'.repeat(15)
    const lines = bancoDoBrasil240WithJurosAndMultaStub('02', invalidJuros, invalidMulta)
    const segmentoPIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoP(line))
    const segmentoRIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoR(line))
    const cnabFile = CnabFile.fromLines(lines)
    const expectedErrors = [
      new CnabGenericFieldError({
        message: 'Campo juros com formato inválido: ' + invalidJuros,
        lineNumber: segmentoPIndex,
        fieldKey: 'juros',
        range: [127, 141]
      }),
      new CnabGenericFieldError({
        message: 'Campo multa com formato inválido: ' + invalidMulta,
        lineNumber: segmentoRIndex,
        fieldKey: 'multa',
        range: [75, 89]
      })
    ]

    // When
    const result = cnabFile.validate(true)

    // Then
    expect(result).toEqual({ isValid: false, errors: expectedErrors })
    expect(() => cnabFile.read()).toThrow(CnabInvalidFileException)
  })

  it.each([
    ['31', 'valid', '0000000000203', '000000000150'],
    ['31', 'invalid', 'A'.repeat(13), 'A'.repeat(12)],
    ['32', 'valid', '0000000000203', '000000000150'],
    ['32', 'invalid', 'A'.repeat(13), 'A'.repeat(12)]
  ])('given banco do brasil cnab400 file with especie %s and %s juros and multa when validating and reading then ignores juros and multa', (especie: string, _: string, juros: string, multa: string): void => {
    // Given
    const cnabFile = CnabFile.fromLines(bancoDoBrasil400WithJurosAndMultaStub(especie, juros, multa))

    // When
    const result = cnabFile.validate(true)
    const boleto = cnabFile.read().boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.especie_do_titulo).toBe(especie)
    expect(boleto.fields).not.toHaveProperty('juros')
    expect(boleto.fields).not.toHaveProperty('multa')
  })

  it('given banco do brasil cnab400 file with especie 02 and valid juros and multa when validating and reading then reads juros and multa', (): void => {
    // Given
    const cnabFile = CnabFile.fromLines(bancoDoBrasil400WithJurosAndMultaStub('02', '0000000000203', '000000000150'))

    // When
    const result = cnabFile.validate(true)
    const boleto = cnabFile.read().boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.juros).toBe(2.03)
    expect(boleto.fields.multa).toBe(1.5)
  })

  it('given banco do brasil cnab400 file with especie 02 and invalid juros and multa when validating then rejects the file with the juros and multa errors', (): void => {
    // Given
    const invalidJuros = 'A'.repeat(13)
    const invalidMulta = 'A'.repeat(12)
    const lines = bancoDoBrasil400WithJurosAndMultaStub('02', invalidJuros, invalidMulta)
    const registro7Index = lines.findIndex(line => Cnab400LineTypeChecker.isRegistro(line, '7'))
    const registro5Index = lines.findIndex(line => Cnab400LineTypeChecker.isRegistro(line, '5', '99'))
    const cnabFile = CnabFile.fromLines(lines)
    const expectedErrors = [
      new CnabGenericFieldError({
        message: 'Campo juros com formato inválido: ' + invalidJuros,
        lineNumber: registro7Index,
        fieldKey: 'juros',
        range: [161, 173]
      }),
      new CnabGenericFieldError({
        message: 'Campo multa com formato inválido: ' + invalidMulta,
        lineNumber: registro5Index,
        fieldKey: 'multa',
        range: [11, 22]
      })
    ]

    // When
    const result = cnabFile.validate(true)

    // Then
    expect(result).toEqual({ isValid: false, errors: expectedErrors })
    expect(() => cnabFile.read()).toThrow(CnabInvalidFileException)
  })

  it.each([
    ['31', 'valid', '000000000001550', '000000000000300'],
    ['31', 'invalid', 'A'.repeat(15), 'A'.repeat(15)],
    ['32', 'valid', '000000000001550', '000000000000300'],
    ['32', 'invalid', 'A'.repeat(15), 'A'.repeat(15)]
  ])('given banco do brasil cnab240 file with especie %s and %s descontos 1 and 2 when validating and reading then ignores the descontos', (especie: string, _: string, valorDeDesconto1: string, valorDeDesconto2: string): void => {
    // Given
    const cnabFile = CnabFile.fromLines(bancoDoBrasil240WithDescontosStub(especie, valorDeDesconto1, valorDeDesconto2))

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)
    const boleto = cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS).boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.especie_do_titulo).toBe(especie)
    expect(boleto.fields).not.toHaveProperty('valor_de_desconto_1')
    expect(boleto.fields).not.toHaveProperty('valor_de_desconto_2')
  })

  it('given banco do brasil cnab240 file with especie 02 and valid descontos 1 and 2 when validating and reading then reads the descontos', (): void => {
    // Given
    const cnabFile = CnabFile.fromLines(bancoDoBrasil240WithDescontosStub('02', '000000000001550', '000000000000300'))

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)
    const boleto = cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS).boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.valor_de_desconto_1).toBe(15.5)
    expect(boleto.fields.valor_de_desconto_2).toBe(3)
  })

  it('given banco do brasil cnab240 file with especie 02 and invalid descontos 1 and 2 when validating then rejects the file with the desconto errors', (): void => {
    // Given
    const invalidValorDeDesconto1 = 'A'.repeat(15)
    const invalidValorDeDesconto2 = 'A'.repeat(15)
    const lines = bancoDoBrasil240WithDescontosStub('02', invalidValorDeDesconto1, invalidValorDeDesconto2)
    const segmentoPIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoP(line))
    const segmentoRIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoR(line))
    const cnabFile = CnabFile.fromLines(lines)
    const expectedErrors = [
      new CnabGenericFieldError({
        message: 'Campo valor_de_desconto_1 com formato inválido: ' + invalidValorDeDesconto1,
        lineNumber: segmentoPIndex,
        fieldKey: 'valor_de_desconto_1',
        range: getFieldRange(BancoDoBrasil240.ValorDeDesconto1BoletoField)
      }),
      new CnabGenericFieldError({
        message: 'Campo valor_de_desconto_2 com formato inválido: ' + invalidValorDeDesconto2,
        lineNumber: segmentoRIndex,
        fieldKey: 'valor_de_desconto_2',
        range: getFieldRange(BancoDoBrasil240.ValorDeDesconto2BoletoField)
      })
    ]

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)

    // Then
    expect(result).toEqual({ isValid: false, errors: expectedErrors })
    expect(() => cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS)).toThrow(CnabInvalidFileException)
  })

  it.each([
    ['31', 'valid', '0000000001550', '00000000000000300'],
    ['31', 'invalid', 'A'.repeat(13), 'A'.repeat(17)],
    ['32', 'valid', '0000000001550', '00000000000000300'],
    ['32', 'invalid', 'A'.repeat(13), 'A'.repeat(17)]
  ])('given banco do brasil cnab400 file with especie %s and %s descontos 1 and 2 when validating and reading then ignores the descontos', (especie: string, _: string, valorDeDesconto1: string, valorDeDesconto2: string): void => {
    // Given
    const cnabFile = CnabFile.fromLines(bancoDoBrasil400WithDescontosStub(especie, valorDeDesconto1, valorDeDesconto2))

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)
    const boleto = cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS).boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.especie_do_titulo).toBe(especie)
    expect(boleto.fields).not.toHaveProperty('valor_de_desconto_1')
    expect(boleto.fields).not.toHaveProperty('valor_de_desconto_2')
  })

  it('given banco do brasil cnab400 file with especie 02 and valid descontos 1 and 2 when validating and reading then reads the descontos', (): void => {
    // Given
    const cnabFile = CnabFile.fromLines(bancoDoBrasil400WithDescontosStub('02', '0000000001550', '00000000000000300'))

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)
    const boleto = cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS).boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.valor_de_desconto_1).toBe(15.5)
    expect(boleto.fields.valor_de_desconto_2).toBe(3)
  })

  it('given banco do brasil cnab400 file with especie 02 and invalid descontos 1 and 2 when validating then rejects the file with the desconto errors', (): void => {
    // Given
    const invalidValorDeDesconto1 = 'A'.repeat(13)
    const invalidValorDeDesconto2 = 'A'.repeat(17)
    const lines = bancoDoBrasil400WithDescontosStub('02', invalidValorDeDesconto1, invalidValorDeDesconto2)
    const registro7Index = lines.findIndex(line => Cnab400LineTypeChecker.isRegistro(line, '7'))
    const registro5Index = lines.findIndex(line => Cnab400LineTypeChecker.isRegistro(line, '5', '07'))
    const cnabFile = CnabFile.fromLines(lines)
    const expectedErrors = [
      new CnabGenericFieldError({
        message: 'Campo valor_de_desconto_1 com formato inválido: ' + invalidValorDeDesconto1,
        lineNumber: registro7Index,
        fieldKey: 'valor_de_desconto_1',
        range: getFieldRange(BancoDoBrasil400.ValorDeDesconto1BoletoField)
      }),
      new CnabGenericFieldError({
        message: 'Campo valor_de_desconto_2 com formato inválido: ' + invalidValorDeDesconto2,
        lineNumber: registro5Index,
        fieldKey: 'valor_de_desconto_2',
        range: getFieldRange(BancoDoBrasil400.ValorDeDesconto2BoletoField)
      })
    ]

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)

    // Then
    expect(result).toEqual({ isValid: false, errors: expectedErrors })
    expect(() => cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS)).toThrow(CnabInvalidFileException)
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
