import { describe, it, expect } from '@jest/globals'
import { Cnab, CnabBoleto } from '@cnab/type/cnab'
import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFile } from '@cnab/type/cnab-file'
import { CnabFileType } from '@cnab/type/cnab-file-type'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CnabFieldErrorCode } from '@cnab/type/cnab-validation-error'
import { CnabWriter } from '@cnab/type/cnab-writer'
import { CNAB_RETORNO_BANK_SCHEMAS } from '@cnab/bank/cnab-retorno-bank-schemas'
import { CnabMinimumLinesNotReachedException, CnabWriteNotSupportedException } from '@cnab/exception/cnab-exception'

function cnabStub(...boletos: Array<Record<string, unknown>>): Cnab {
  return new Cnab({ boletos: boletos.map((fields: Record<string, unknown>): CnabBoleto => new CnabBoleto({ fields })) })
}

describe('CnabWriter', (): void => {
  const everyFieldByBank: Array<[CnabBank, Record<string, unknown>]> = [
    [CnabBank.BANCODOBRASIL, {
      codigo_de_ocorrencia: '06',
      data_de_ocorrencia: new Date(2026, 5, 3),
      seu_numero: 'NF82697-02',
      valor_pago: 102.5,
      juros_multa: 2.5
    }],
    [CnabBank.BRADESCO, {
      codigo_de_ocorrencia: '06',
      data_de_ocorrencia: new Date(2026, 5, 3),
      valor_pago: 102.5,
      juros_multa: 2.5
    }],
    [CnabBank.CAIXA, {
      codigo_de_ocorrencia: '21',
      data_de_ocorrencia: new Date(2026, 5, 3),
      valor_pago: 102.5,
      juros_pagos: 2.5,
      multa_paga: 1.5
    }],
    [CnabBank.ITAU, {
      codigo_de_ocorrencia: '06',
      data_de_ocorrencia: new Date(2026, 5, 3),
      valor_pago: 102.5,
      juros_multa: 2.5
    }],
    [CnabBank.SANTANDER, {
      codigo_de_ocorrencia: '06',
      data_de_ocorrencia: new Date(2026, 5, 3),
      valor_pago: 102.5,
      juros_multa: 2.5
    }],
    [CnabBank.SICOOB, {
      codigo_de_ocorrencia: '06',
      data_de_ocorrencia: new Date(2026, 5, 3),
      valor_pago: 102.5,
      juros_multa: 2.5
    }],
    [CnabBank.SICREDI, {
      codigo_de_ocorrencia: '06',
      data_de_ocorrencia: new Date(2026, 5, 3),
      valor_pago: 102.5,
      juros_pagos: 2.5,
      multa_paga: 1.5
    }]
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

  it('given no boletos when writing then refuses it', (): void => {
    // When
    const write = (): string[] => CnabWriter.write(cnabStub(), CnabBank.BRADESCO, CnabFormat.CNAB400, CnabFileType.RETORNO)

    // Then
    expect(write).toThrow(CnabMinimumLinesNotReachedException)
  })
})
