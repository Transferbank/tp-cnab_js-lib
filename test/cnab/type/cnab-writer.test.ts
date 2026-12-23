import { describe, it, expect } from '@jest/globals'
import { Cnab, CnabBoleto } from '@cnab/type/cnab'
import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFile } from '@cnab/type/cnab-file'
import { CnabFileType } from '@cnab/type/cnab-file-type'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CnabFieldErrorCode } from '@cnab/type/cnab-validation-error'
import { CnabWriter } from '@cnab/type/cnab-writer'
import { CNAB_RETORNO_BANK_SCHEMAS } from '@cnab/bank/cnab-retorno-bank-schemas'
import { CNAB_RETORNO_WRITE_EXAMPLES } from '@cnab/bank/retorno/cnab-retorno-write-examples'
import { CnabMinimumLinesNotReachedException, CnabWriteNotSupportedException } from '@cnab/exception/cnab-exception'

function cnabStub(...boletos: Array<Record<string, unknown>>): Cnab {
  return new Cnab({ boletos: boletos.map((fields: Record<string, unknown>): CnabBoleto => new CnabBoleto({ fields })) })
}

describe('CnabWriter', (): void => {
  const commonFields = {
    codigo_de_ocorrencia: '06',
    data_de_ocorrencia: new Date(2026, 5, 3),
    seu_numero: 'NF82697-02',
    valor_pago: 102.5
  }
  const withJurosMulta = { ...commonFields, uso_da_empresa: 'PED1234-1/3', juros_multa: 2.5 }
  const withJurosAndMultaSeparados = { ...commonFields, juros_pagos: 2.5, multa_paga: 1.5 }

  const everyFieldByBank: Array<[CnabBank, Record<string, unknown>]> = [
    [CnabBank.BANCODOBRASIL, { ...withJurosMulta, nosso_numero: '90076541000043451' }],
    [CnabBank.BRADESCO, { ...withJurosMulta, nosso_numero: '09100010629P' }],
    [CnabBank.CAIXA, {
      ...withJurosAndMultaSeparados,
      codigo_de_ocorrencia: '21',
      uso_da_empresa: 'PED1234-1/3',
      nosso_numero: '01000000000000001'
    }],
    [CnabBank.ITAU, { ...withJurosMulta, nosso_numero: '10377333' }],
    [CnabBank.SANTANDER, { ...withJurosMulta, nosso_numero: '30074142' }],
    [CnabBank.SICOOB, { ...withJurosMulta, nosso_numero: '000000010014' }],
    [CnabBank.SICREDI, { ...withJurosAndMultaSeparados, nosso_numero: '262000001' }]
  ]

  it.each(everyFieldByBank)('given boletos of %s with every field of the layout when writing then the file is read back with the same boletos', (bank: CnabBank, fields: Record<string, unknown>): void => {
    // Given
    const cnab = cnabStub({ codigo_de_ocorrencia: '02' }, fields)
    const layoutKeys: string[] = []
    for (const fieldClass of CNAB_RETORNO_BANK_SCHEMAS[bank][CnabFormat.CNAB400].boleto.fields) {
      layoutKeys.push(new fieldClass('', 0).fieldKey)
    }

    // When
    const lines = CnabWriter.write(cnab, bank, CnabFormat.CNAB400, CnabFileType.RETORNO)
    const cnabFile = CnabFile.fromLines(lines)
    const sequenciais = lines.map((line: string): string => line.substring(394))

    // Then
    expect(cnabFile.bank).toBe(bank)
    expect(cnabFile.fileType).toBe(CnabFileType.RETORNO)
    expect(cnabFile.read().boletos).toEqual(cnab.boletos)
    expect(sequenciais).toEqual(['000001', '000002', '000003', '000004'])
    expect(Object.keys(fields).sort()).toEqual(layoutKeys.sort())
  })

  it.each([
    ['a field that the layout does not have', { codigo_de_ocorrencia: '06', nome_do_sacado: 'MARIA EXEMPLO' }, CnabFieldErrorCode.FIELD_NOT_IN_LAYOUT, 'nome_do_sacado'],
    ['a value that cannot be written', { codigo_de_ocorrencia: '06', valor_pago: '102.5' }, CnabFieldErrorCode.VALUE_NOT_WRITABLE, 'valor_pago'],
    ['no código de ocorrência', {}, CnabFieldErrorCode.INVALID_FORMAT, 'codigo_de_ocorrencia']
  ])('given a second boleto with %s when writing then refuses it and points to its line', (_: string, fields: Record<string, unknown>, code: CnabFieldErrorCode, fieldKey: string): void => {
    // Given
    const cnab = cnabStub({ codigo_de_ocorrencia: '02' }, fields)

    // When
    const write = (): string[] => CnabWriter.write(cnab, CnabBank.BANCODOBRASIL, CnabFormat.CNAB400, CnabFileType.RETORNO)

    // Then
    expect(write).toThrow(expect.objectContaining({
      errors: [expect.objectContaining({ code, fieldKey, lineNumber: 2 })]
    }))
  })

  it('given a valor pago in an Itaú baixa, which the reader ignores, when writing then refuses it', (): void => {
    // Given
    const cnab = cnabStub({ codigo_de_ocorrencia: '09', valor_pago: 102.5 })

    // When
    const write = (): string[] => CnabWriter.write(cnab, CnabBank.ITAU, CnabFormat.CNAB400, CnabFileType.RETORNO)

    // Then
    expect(write).toThrow(expect.objectContaining({
      errors: [expect.objectContaining({ code: CnabFieldErrorCode.WRITTEN_VALUE_MISMATCH, fieldKey: 'valor_pago', lineNumber: 1 })]
    }))
  })

  it.each([
    [CnabFormat.CNAB240, CnabFileType.RETORNO],
    [CnabFormat.CNAB400, CnabFileType.REMESSA]
  ])('given the CNAB %s %s, which the lib does not write, when writing then refuses it', (format: CnabFormat, fileType: CnabFileType): void => {
    // When
    const write = (): string[] => CnabWriter.write(cnabStub({ codigo_de_ocorrencia: '02' }), CnabBank.BRADESCO, format, fileType)

    // Then
    expect(write).toThrow(CnabWriteNotSupportedException)
  })

  it('given the Banco do Brasil when asking for the template then lists every field of the layout with its type and an example', (): void => {
    // When
    const template = CnabWriter.template(CnabBank.BANCODOBRASIL, CnabFormat.CNAB400, CnabFileType.RETORNO)

    // Then
    expect(template).toBe([
      'const cnab = new Cnab({',
      '  boletos: [',
      '    new CnabBoleto({',
      '      fields: {',
      "        codigo_de_ocorrencia: '06', // string, obrigatório",
      '        valor_pago: 102.5, // number',
      '        juros_multa: 2.5, // number',
      '        data_de_ocorrencia: new Date(2026, 5, 3), // Date',
      "        seu_numero: 'NF1001', // string",
      "        uso_da_empresa: 'PEDIDO-1001', // string",
      "        nosso_numero: '12345' // string",
      '      }',
      '    })',
      '  ]',
      '})'
    ].join('\n'))
  })

  it.each(everyFieldByBank)('given the layout of %s when writing the examples of the template then every field has an example and the file is accepted', (bank: CnabBank): void => {
    // Given
    const layoutKeys: string[] = []
    const fields: Record<string, unknown> = {}
    for (const fieldClass of CNAB_RETORNO_BANK_SCHEMAS[bank][CnabFormat.CNAB400].boleto.fields) {
      const fieldKey = new fieldClass('', 0).fieldKey
      layoutKeys.push(fieldKey)
      fields[fieldKey] = CNAB_RETORNO_WRITE_EXAMPLES[fieldKey]
    }

    // When
    const lines = CnabWriter.write(cnabStub(fields), bank, CnabFormat.CNAB400, CnabFileType.RETORNO)

    // Then
    expect(Object.keys(CNAB_RETORNO_WRITE_EXAMPLES)).toEqual(expect.arrayContaining(layoutKeys))
    expect(lines).toHaveLength(3)
  })

  it.each([
    [CnabFormat.CNAB240, CnabFileType.RETORNO],
    [CnabFormat.CNAB400, CnabFileType.REMESSA]
  ])('given the CNAB %s %s, which the lib does not write, when asking for the template then refuses it', (format: CnabFormat, fileType: CnabFileType): void => {
    // When
    const template = (): string => CnabWriter.template(CnabBank.BRADESCO, format, fileType)

    // Then
    expect(template).toThrow(CnabWriteNotSupportedException)
  })

  it('given no boletos when writing then refuses it', (): void => {
    // When
    const write = (): string[] => CnabWriter.write(cnabStub(), CnabBank.BRADESCO, CnabFormat.CNAB400, CnabFileType.RETORNO)

    // Then
    expect(write).toThrow(CnabMinimumLinesNotReachedException)
  })
})
