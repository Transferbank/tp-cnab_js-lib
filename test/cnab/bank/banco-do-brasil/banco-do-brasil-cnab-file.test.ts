import { describe, it, expect } from '@jest/globals'
import * as path from 'path'
import { CnabFile } from '@cnab/type/cnab-file'
import { CnabInvalidFileException } from '@cnab/exception/cnab-exception'
import { CnabFieldErrorCode } from '@cnab/type/cnab-validation-error'
import { Cnab240LineTypeChecker, Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'
import { CNAB_EMAIL_FIELDS } from '@cnab/bank/cnab-email-fields'
import { CNAB_SEU_NUMERO_FIELDS } from '@cnab/bank/cnab-identification-fields'
import { CNAB_DATA_DE_MULTA_FIELDS } from '@cnab/bank/cnab-multa-fields'
import { CNAB_DESCONTOS_2_E_3_FIELDS } from '@cnab/bank/cnab-desconto-fields'
import { getTipoDeDesconto } from '@cnab/bank/cnab-tipo-de-desconto-tables'
import { CnabTipoDeDesconto } from '@cnab/type/cnab-tipo-de-desconto'
import * as BancoDoBrasil240 from '@cnab/bank/banco-do-brasil/cnab/cnab240/field/fields'
import * as BancoDoBrasil400 from '@cnab/bank/banco-do-brasil/cnab/cnab400/field/fields'
import { ComandoBoletoField as BancoDoBrasil400ComandoBoletoField } from '@cnab/bank/banco-do-brasil/cnab/cnab400/field/comando-boleto-field'
import { getFieldRange, openExample, readExampleLines, replaceLineRange, resPath } from '@test/test-utils'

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

function bancoDoBrasil400WithValoresDeDescontoStub(comando: string, descontoPositions1: string, valorDeDesconto2: string, valorDeDesconto3: string): string[] {
  const lines = bancoDoBrasil400WithRegistro7Stub(comando, descontoPositions1)
  const registro7Index = lines.findIndex(line => Cnab400LineTypeChecker.isRegistro(line, '7'))
  let registro5Descontos = '507' + ' '.repeat(397)
  registro5Descontos = replaceLineRange(registro5Descontos, getFieldRange(BancoDoBrasil400.ValorDeDesconto2BoletoField), valorDeDesconto2)
  registro5Descontos = replaceLineRange(registro5Descontos, getFieldRange(BancoDoBrasil400.ValorDeDesconto3BoletoField), valorDeDesconto3)
  lines.splice(registro7Index + 1, 0, registro5Descontos)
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

describe('banco do brasil cnab-file', (): void => {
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

  it('given banco do brasil cnab400 with record 5 service type 03 when reading the seu número then it replaces the one in record 7', (): void => {
    // Given
    const cnabFile = openExample('banco-do-brasil/cnab400/banco_do_brasil_cnab_400.REM')

    // When
    const boletos = cnabFile.read(CNAB_SEU_NUMERO_FIELDS).boletos

    // Then
    expect(boletos[0].fields.seu_numero).toBe('XX10001-01')
    expect(boletos[boletos.length - 1].fields.seu_numero).toBe('XX100037-02')
  })

  it('given banco do brasil cnab240 file with a percentual desconto 1 when reading then reads the codigo, data and valor of the desconto', (): void => {
    // Given
    const codigoPercentual = '2'
    const dataDeDesconto = '10122026'
    const valorDeDesconto = '000000000001550'
    const lines = readExampleLines(path.join(resPath(), 'banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt'))
    const segmentoPIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoP(line))
    lines[segmentoPIndex] = replaceLineRange(lines[segmentoPIndex], getFieldRange(BancoDoBrasil240.CodigoDeDesconto1BoletoField), codigoPercentual)
    lines[segmentoPIndex] = replaceLineRange(lines[segmentoPIndex], getFieldRange(BancoDoBrasil240.DataDeDesconto1BoletoField), dataDeDesconto)
    lines[segmentoPIndex] = replaceLineRange(lines[segmentoPIndex], getFieldRange(BancoDoBrasil240.ValorDeDesconto1BoletoField), valorDeDesconto)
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

  it('given banco do brasil cnab400 file with descontos 2 and 3 in a registro 5 of service type 07 when reading with CNAB_DESCONTOS_2_E_3_FIELDS then reads both descontos', (): void => {
    // Given
    const comandoDeRegistro = '01'
    const dataDeDesconto1 = '081226'
    const valorDeDesconto1 = '0000000002000'
    const dataDeDesconto2 = '101226'
    const valorDeDesconto2 = '00000000000001550'
    const dataDeDesconto3 = '121226'
    const valorDeDesconto3 = '00000000000000300'
    let registro5Descontos = '507' + ' '.repeat(397)
    registro5Descontos = replaceLineRange(registro5Descontos, getFieldRange(BancoDoBrasil400.DataDeDesconto2BoletoField), dataDeDesconto2)
    registro5Descontos = replaceLineRange(registro5Descontos, getFieldRange(BancoDoBrasil400.ValorDeDesconto2BoletoField), valorDeDesconto2)
    registro5Descontos = replaceLineRange(registro5Descontos, getFieldRange(BancoDoBrasil400.DataDeDesconto3BoletoField), dataDeDesconto3)
    registro5Descontos = replaceLineRange(registro5Descontos, getFieldRange(BancoDoBrasil400.ValorDeDesconto3BoletoField), valorDeDesconto3)
    const lines = bancoDoBrasil400WithRegistro7Stub(comandoDeRegistro, dataDeDesconto1 + valorDeDesconto1)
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

  it.each([
    {
      missingDesconto: 'desconto 1',
      descontoPositions1: '0'.repeat(19),
      valorDeDesconto2: '00000000000001550',
      valorDeDesconto3: '0'.repeat(17),
      InvalidField: BancoDoBrasil400.ValorDeDesconto2BoletoField,
      fieldKey: 'valor_de_desconto_2'
    },
    {
      missingDesconto: 'desconto 2',
      descontoPositions1: '0812260000000002000',
      valorDeDesconto2: '0'.repeat(17),
      valorDeDesconto3: '00000000000000300',
      InvalidField: BancoDoBrasil400.ValorDeDesconto3BoletoField,
      fieldKey: 'valor_de_desconto_3'
    }
  ])('given banco do brasil cnab400 file with comando 01 and no $missingDesconto when validating then rejects the $fieldKey', ({ descontoPositions1, valorDeDesconto2, valorDeDesconto3, InvalidField, fieldKey }): void => {
    // Given
    const comandoDeRegistro = '01'
    const lines = bancoDoBrasil400WithValoresDeDescontoStub(comandoDeRegistro, descontoPositions1, valorDeDesconto2, valorDeDesconto3)
    const registro5Index = lines.findIndex(line => Cnab400LineTypeChecker.isRegistro(line, '5', '07'))
    const cnabFile = CnabFile.fromLines(lines)
    const expectedErrors = [
      {
        code: CnabFieldErrorCode.MISSING_PREVIOUS_DESCONTO,
        lineNumber: registro5Index,
        fieldKey,
        range: getFieldRange(InvalidField)
      }
    ]

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)

    // Then
    expect(result).toMatchObject({ isValid: false, errors: expectedErrors })
    expect(() => cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS)).toThrow(CnabInvalidFileException)
  })

  it('given banco do brasil cnab400 file with comando 31 (conceder desconto) and only the desconto 2 when reading then reads it, since the desconto 1 may already be registered', (): void => {
    // Given
    const comandoDeConcederDesconto = '31'
    const semDesconto1 = '0'.repeat(19)
    const semDesconto3 = '0'.repeat(17)
    const cnabFile = CnabFile.fromLines(bancoDoBrasil400WithValoresDeDescontoStub(comandoDeConcederDesconto, semDesconto1, '00000000000001550', semDesconto3))

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)
    const boleto = cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS).boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.valor_de_desconto_2).toBe(15.5)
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
      {
        code: CnabFieldErrorCode.DESCONTO_CODE_MISMATCH,
        lineNumber: segmentoRIndex,
        fieldKey: 'codigo_de_desconto_2',
        range: getFieldRange(BancoDoBrasil240.CodigoDeDesconto2BoletoField)
      }
    ]

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)

    // Then
    expect(result).toMatchObject({ isValid: false, errors: expectedErrors })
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
      {
        code: CnabFieldErrorCode.DESCONTO_CODE_MISMATCH,
        lineNumber: segmentoRIndex,
        fieldKey: 'codigo_de_desconto_2',
        range: getFieldRange(BancoDoBrasil240.CodigoDeDesconto2BoletoField)
      },
      {
        code: CnabFieldErrorCode.DESCONTO_CODE_MISMATCH,
        lineNumber: segmentoRIndex,
        fieldKey: 'codigo_de_desconto_3',
        range: getFieldRange(BancoDoBrasil240.CodigoDeDesconto3BoletoField)
      }
    ]

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)

    // Then
    expect(result).toMatchObject({ isValid: false, errors: expectedErrors })
    expect(() => cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS)).toThrow(CnabInvalidFileException)
  })

  it('given banco do brasil cnab240 file with desconto 1 and 3 codes and no desconto 2 code when validating then rejects the desconto 3 code', (): void => {
    // Given
    const codigoDosDescontos1E3 = '1'
    const semDesconto = '0'
    const lines = bancoDoBrasil240WithCodigosDeDescontoStub(codigoDosDescontos1E3, semDesconto, codigoDosDescontos1E3)
    const segmentoRIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoR(line))
    const cnabFile = CnabFile.fromLines(lines)
    const expectedErrors = [
      {
        code: CnabFieldErrorCode.MISSING_PREVIOUS_DESCONTO,
        lineNumber: segmentoRIndex,
        fieldKey: 'codigo_de_desconto_3',
        range: getFieldRange(BancoDoBrasil240.CodigoDeDesconto3BoletoField)
      }
    ]

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)

    // Then
    expect(result).toMatchObject({ isValid: false, errors: expectedErrors })
    expect(() => cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS)).toThrow(CnabInvalidFileException)
  })

  it('given banco do brasil cnab240 file with movimento 31 (alteração de outros dados) and no desconto 2 code when reading then reads the desconto 3, since the desconto 2 may already be registered', (): void => {
    // Given
    const movimentoDeAlteracao = '31'
    const codigoDosDescontos1E3 = '1'
    const semDesconto = '0'
    const lines = bancoDoBrasil240WithCodigosDeDescontoStub(codigoDosDescontos1E3, semDesconto, codigoDosDescontos1E3)
    const segmentoRIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoR(line))
    lines[segmentoRIndex] = replaceLineRange(lines[segmentoRIndex], [16, 17], movimentoDeAlteracao)
    const cnabFile = CnabFile.fromLines(lines)

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)
    const boleto = cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS).boletos[0]

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(boleto.fields.codigo_de_desconto_3).toBe(codigoDosDescontos1E3)
  })

  it.each([
    ['31', 'valid', '000000000000203', '000000000000150'],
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

  it('given banco do brasil cnab240 file with especie 02 and invalid juros and multa when validating then rejects the file with the juros and multa errors', (): void => {
    // Given
    const invalidJuros = 'A'.repeat(15)
    const invalidMulta = 'A'.repeat(15)
    const lines = bancoDoBrasil240WithJurosAndMultaStub('02', invalidJuros, invalidMulta)
    const segmentoPIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoP(line))
    const segmentoRIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoR(line))
    const cnabFile = CnabFile.fromLines(lines)
    const expectedErrors = [
      {
        code: CnabFieldErrorCode.INVALID_FORMAT,
        lineNumber: segmentoPIndex,
        fieldKey: 'juros',
        range: [127, 141]
      },
      {
        code: CnabFieldErrorCode.INVALID_FORMAT,
        lineNumber: segmentoRIndex,
        fieldKey: 'multa',
        range: [75, 89]
      }
    ]

    // When
    const result = cnabFile.validate(true)

    // Then
    expect(result).toMatchObject({ isValid: false, errors: expectedErrors })
    expect(() => cnabFile.read()).toThrow(CnabInvalidFileException)
  })

  it.each([
    ['31', 'valid', '0000000000203', '000000000150'],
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

  it('given banco do brasil cnab400 file with especie 02 and invalid juros and multa when validating then rejects the file with the juros and multa errors', (): void => {
    // Given
    const invalidJuros = 'A'.repeat(13)
    const invalidMulta = 'A'.repeat(12)
    const lines = bancoDoBrasil400WithJurosAndMultaStub('02', invalidJuros, invalidMulta)
    const registro7Index = lines.findIndex(line => Cnab400LineTypeChecker.isRegistro(line, '7'))
    const registro5Index = lines.findIndex(line => Cnab400LineTypeChecker.isRegistro(line, '5', '99'))
    const cnabFile = CnabFile.fromLines(lines)
    const expectedErrors = [
      {
        code: CnabFieldErrorCode.INVALID_FORMAT,
        lineNumber: registro7Index,
        fieldKey: 'juros',
        range: [161, 173]
      },
      {
        code: CnabFieldErrorCode.INVALID_FORMAT,
        lineNumber: registro5Index,
        fieldKey: 'multa',
        range: [11, 22]
      }
    ]

    // When
    const result = cnabFile.validate(true)

    // Then
    expect(result).toMatchObject({ isValid: false, errors: expectedErrors })
    expect(() => cnabFile.read()).toThrow(CnabInvalidFileException)
  })

  it.each([
    ['31', 'valid', '000000000001550', '000000000000300'],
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

  it('given banco do brasil cnab240 file with especie 02 and invalid descontos 1 and 2 when validating then rejects the file with the desconto errors', (): void => {
    // Given
    const invalidValorDeDesconto1 = 'A'.repeat(15)
    const invalidValorDeDesconto2 = 'A'.repeat(15)
    const lines = bancoDoBrasil240WithDescontosStub('02', invalidValorDeDesconto1, invalidValorDeDesconto2)
    const segmentoPIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoP(line))
    const segmentoRIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoR(line))
    const cnabFile = CnabFile.fromLines(lines)
    const expectedErrors = [
      {
        code: CnabFieldErrorCode.INVALID_FORMAT,
        lineNumber: segmentoPIndex,
        fieldKey: 'valor_de_desconto_1',
        range: getFieldRange(BancoDoBrasil240.ValorDeDesconto1BoletoField)
      },
      {
        code: CnabFieldErrorCode.INVALID_FORMAT,
        lineNumber: segmentoRIndex,
        fieldKey: 'valor_de_desconto_2',
        range: getFieldRange(BancoDoBrasil240.ValorDeDesconto2BoletoField)
      }
    ]

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)

    // Then
    expect(result).toMatchObject({ isValid: false, errors: expectedErrors })
    expect(() => cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS)).toThrow(CnabInvalidFileException)
  })

  it.each([
    ['31', 'valid', '0000000001550', '00000000000000300'],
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

  it('given banco do brasil cnab400 file with especie 02 and invalid descontos 1 and 2 when validating then rejects the file with the desconto errors', (): void => {
    // Given
    const invalidValorDeDesconto1 = 'A'.repeat(13)
    const invalidValorDeDesconto2 = 'A'.repeat(17)
    const lines = bancoDoBrasil400WithDescontosStub('02', invalidValorDeDesconto1, invalidValorDeDesconto2)
    const registro7Index = lines.findIndex(line => Cnab400LineTypeChecker.isRegistro(line, '7'))
    const registro5Index = lines.findIndex(line => Cnab400LineTypeChecker.isRegistro(line, '5', '07'))
    const cnabFile = CnabFile.fromLines(lines)
    const expectedErrors = [
      {
        code: CnabFieldErrorCode.INVALID_FORMAT,
        lineNumber: registro7Index,
        fieldKey: 'valor_de_desconto_1',
        range: getFieldRange(BancoDoBrasil400.ValorDeDesconto1BoletoField)
      },
      {
        code: CnabFieldErrorCode.INVALID_FORMAT,
        lineNumber: registro5Index,
        fieldKey: 'valor_de_desconto_2',
        range: getFieldRange(BancoDoBrasil400.ValorDeDesconto2BoletoField)
      }
    ]

    // When
    const result = cnabFile.validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)

    // Then
    expect(result).toMatchObject({ isValid: false, errors: expectedErrors })
    expect(() => cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS)).toThrow(CnabInvalidFileException)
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
})
