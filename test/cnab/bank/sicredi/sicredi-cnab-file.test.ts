import { describe, it, expect } from '@jest/globals'
import * as path from 'path'
import { CnabFile } from '@cnab/type/cnab-file'
import { CnabFieldErrorCode } from '@cnab/type/cnab-validation-error'
import { Cnab240LineTypeChecker, Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'
import { CNAB_DESCONTOS_2_E_3_FIELDS } from '@cnab/bank/cnab-desconto-fields'
import * as Sicredi240 from '@cnab/bank/sicredi/cnab/cnab240/field/fields'
import * as Sicredi400 from '@cnab/bank/sicredi/cnab/cnab400/field/fields'
import { getFieldRange, readExampleLines, replaceLineRange, resPath } from '@test/test-utils'

function sicredi240WithCodigosDeDescontoStub(movimento: string, codigoDeDesconto1: string, codigoDeDesconto2: string, codigoDeDesconto3: string): string[] {
  const lines = readExampleLines(path.join(resPath(), 'sicredi/cnab240/sicredi_cnab_240.txt'))
  const segmentoPIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoP(line))
  const segmentoRIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoR(line))
  lines[segmentoPIndex] = replaceLineRange(lines[segmentoPIndex], getFieldRange(Sicredi240.CodigoDeDesconto1BoletoField), codigoDeDesconto1)
  lines[segmentoRIndex] = replaceLineRange(lines[segmentoRIndex], [16, 17], movimento)
  lines[segmentoRIndex] = replaceLineRange(lines[segmentoRIndex], getFieldRange(Sicredi240.CodigoDeDesconto2BoletoField), codigoDeDesconto2)
  lines[segmentoRIndex] = replaceLineRange(lines[segmentoRIndex], getFieldRange(Sicredi240.CodigoDeDesconto3BoletoField), codigoDeDesconto3)
  return lines
}

function sicredi400WithValoresDeDescontoStub(instrucao: string, valorDeDesconto1: string, valorDeDesconto2: string, valorDeDesconto3: string): string[] {
  const lines = readExampleLines(path.join(resPath(), 'sicredi/cnab400/sicredi_cnab_400.REM'))
  const registro1Index = lines.findIndex(line => Cnab400LineTypeChecker.isRegistro(line, '1'))
  lines[registro1Index] = replaceLineRange(lines[registro1Index], [109, 110], instrucao)
  lines[registro1Index] = replaceLineRange(lines[registro1Index], getFieldRange(Sicredi400.ValorDeDesconto1BoletoField), valorDeDesconto1)
  let registro7Descontos = '7' + ' '.repeat(399)
  registro7Descontos = replaceLineRange(registro7Descontos, getFieldRange(Sicredi400.ValorDeDesconto2BoletoField), valorDeDesconto2)
  registro7Descontos = replaceLineRange(registro7Descontos, getFieldRange(Sicredi400.ValorDeDesconto3BoletoField), valorDeDesconto3)
  lines.splice(registro1Index + 1, 0, registro7Descontos)
  return lines
}

describe('sicredi cnab-file', (): void => {
  it('given sicredi cnab400 file with descontos 2 and 3 in a registro 7 when reading with CNAB_DESCONTOS_2_E_3_FIELDS then reads the data and valor of both descontos', (): void => {
    // Given
    const cadastroDeTitulo = '01'
    const valorDeDesconto1 = '0000000002000'
    const dataDeDesconto2 = '101226'
    const valorDeDesconto2 = '0000000001550'
    const dataDeDesconto3 = '121226'
    const valorDeDesconto3 = '0000000000300'
    const lines = sicredi400WithValoresDeDescontoStub(cadastroDeTitulo, valorDeDesconto1, valorDeDesconto2, valorDeDesconto3)
    const registro7Index = lines.findIndex(line => Cnab400LineTypeChecker.isRegistro(line, '7'))
    lines[registro7Index] = replaceLineRange(lines[registro7Index], getFieldRange(Sicredi400.DataDeDesconto2BoletoField), dataDeDesconto2)
    lines[registro7Index] = replaceLineRange(lines[registro7Index], getFieldRange(Sicredi400.DataDeDesconto3BoletoField), dataDeDesconto3)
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
      codigoDeDesconto1: '0',
      codigoDeDesconto2: '1',
      codigoDeDesconto3: '0',
      InvalidField: Sicredi240.CodigoDeDesconto2BoletoField,
      fieldKey: 'codigo_de_desconto_2'
    },
    {
      missingDesconto: 'desconto 2',
      codigoDeDesconto1: '1',
      codigoDeDesconto2: '0',
      codigoDeDesconto3: '1',
      InvalidField: Sicredi240.CodigoDeDesconto3BoletoField,
      fieldKey: 'codigo_de_desconto_3'
    }
  ])('given sicredi cnab240 file with movimento 01 and no $missingDesconto when validating then rejects the $fieldKey', ({ codigoDeDesconto1, codigoDeDesconto2, codigoDeDesconto3, InvalidField, fieldKey }): void => {
    // Given
    const entradaDeTitulo = '01'
    const lines = sicredi240WithCodigosDeDescontoStub(entradaDeTitulo, codigoDeDesconto1, codigoDeDesconto2, codigoDeDesconto3)
    const segmentoRIndex = lines.findIndex(line => Cnab240LineTypeChecker.isSegmentoR(line))
    const expectedErrors = [
      {
        code: CnabFieldErrorCode.MISSING_PREVIOUS_DESCONTO,
        lineNumber: segmentoRIndex,
        fieldKey,
        range: getFieldRange(InvalidField)
      }
    ]

    // When
    const result = CnabFile.fromLines(lines).validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)

    // Then
    expect(result).toMatchObject({ isValid: false, errors: expectedErrors })
  })

  it('given sicredi cnab240 file with movimento 07 (concessão de desconto) and only the desconto 2 when validating then accepts it, since the desconto 1 may already be registered', (): void => {
    // Given
    const concessaoDeDesconto = '07'
    const semDesconto = '0'
    const lines = sicredi240WithCodigosDeDescontoStub(concessaoDeDesconto, semDesconto, '1', semDesconto)

    // When
    const result = CnabFile.fromLines(lines).validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
  })

  it('given sicredi cnab400 file with instrução 01 and no desconto 1 when validating then rejects the valor_de_desconto_2', (): void => {
    // Given
    const cadastroDeTitulo = '01'
    const semDesconto = '0'.repeat(13)
    const lines = sicredi400WithValoresDeDescontoStub(cadastroDeTitulo, semDesconto, '0000000001550', semDesconto)
    const registro7Index = lines.findIndex(line => Cnab400LineTypeChecker.isRegistro(line, '7'))
    const expectedErrors = [
      {
        code: CnabFieldErrorCode.MISSING_PREVIOUS_DESCONTO,
        lineNumber: registro7Index,
        fieldKey: 'valor_de_desconto_2',
        range: getFieldRange(Sicredi400.ValorDeDesconto2BoletoField)
      }
    ]

    // When
    const result = CnabFile.fromLines(lines).validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)

    // Then
    expect(result).toMatchObject({ isValid: false, errors: expectedErrors })
  })

  it.each([
    {
      situation: 'instrução 01 and the descontos 1 and 3, since the desconto 3 only requires the desconto 1',
      instrucao: '01',
      valorDeDesconto1: '0000000002000',
      valorDeDesconto2: '0'.repeat(13),
      valorDeDesconto3: '0000000000300'
    },
    {
      situation: 'instrução 31 (alteração de outros dados) and only the desconto 2, since the desconto 1 may already be registered',
      instrucao: '31',
      valorDeDesconto1: '0'.repeat(13),
      valorDeDesconto2: '0000000001550',
      valorDeDesconto3: '0'.repeat(13)
    }
  ])('given sicredi cnab400 file with $situation when validating then accepts it', ({ instrucao, valorDeDesconto1, valorDeDesconto2, valorDeDesconto3 }): void => {
    // Given
    const lines = sicredi400WithValoresDeDescontoStub(instrucao, valorDeDesconto1, valorDeDesconto2, valorDeDesconto3)

    // When
    const result = CnabFile.fromLines(lines).validate(true, CNAB_DESCONTOS_2_E_3_FIELDS)

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
  })
})
