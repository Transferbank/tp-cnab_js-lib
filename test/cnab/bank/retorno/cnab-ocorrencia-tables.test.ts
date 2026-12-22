import { describe, it, expect } from '@jest/globals'
import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CnabOcorrencia, CnabOcorrenciaTable } from '@cnab/type/cnab-ocorrencia'
import { CNAB_OCORRENCIA_TABLES, getOcorrencia, getOcorrenciaDescription } from '@cnab/bank/retorno/cnab-ocorrencia-tables'
import { isValidOcorrenciaCode } from '@cnab/utils/ocorrencia-parser'

const tables: Array<[string, string, CnabOcorrenciaTable]> = []
for (const [bank, tablesByFormat] of Object.entries(CNAB_OCORRENCIA_TABLES)) {
  for (const [format, table] of Object.entries(tablesByFormat)) {
    tables.push([bank, format, table])
  }
}

describe('cnab-ocorrencia-tables', (): void => {
  it.each(tables)('given the ocorrencia table of %s CNAB %s when listing its codes then each one is well formed and belongs to a single group', (_bank: string, _format: string, table: CnabOcorrenciaTable): void => {
    // Given
    const codes: string[] = []
    for (const descriptionByCode of Object.values(table)) {
      codes.push(...Object.keys(descriptionByCode))
    }

    // When
    const repeatedCodes = codes.filter((code, index) => codes.indexOf(code) !== index)
    const malformedCodes = codes.filter(code => !isValidOcorrenciaCode(code))

    // Then
    expect(codes.length).toBeGreaterThan(0)
    expect(repeatedCodes).toEqual([])
    expect(malformedCodes).toEqual([])
  })
})

describe('getOcorrencia and getOcorrenciaDescription', (): void => {
  it.each([
    ['02', CnabBank.BANCODOBRASIL, CnabFormat.CNAB400, CnabOcorrencia.ENTRADA_CONFIRMADA, 'Confirmação de Entrada de Boleto'],
    ['02', CnabBank.CAIXA, CnabFormat.CNAB400, CnabOcorrencia.BAIXA, 'Baixa Manual Confirmada'],
    ['02', CnabBank.CAIXA, CnabFormat.CNAB240, CnabOcorrencia.ENTRADA_CONFIRMADA, 'Entrada Confirmada'],
    ['99', CnabBank.BANCODOBRASIL, CnabFormat.CNAB400, CnabOcorrencia.OUTRA, null]
  ])('given the code %s of %s CNAB %s when translating then returns the group %s and the description %s', (code: string, bank: CnabBank, format: CnabFormat, expectedOcorrencia: CnabOcorrencia, expectedDescription: string | null): void => {
    // When
    const ocorrencia = getOcorrencia(bank, format, code)
    const description = getOcorrenciaDescription(bank, format, code)

    // Then
    expect(ocorrencia).toBe(expectedOcorrencia)
    expect(description).toBe(expectedDescription)
  })
})
