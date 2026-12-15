import { describe, it, expect } from '@jest/globals'
import { CNAB_OCORRENCIA_TABLES } from '@cnab/bank/cnab-ocorrencia-tables'
import { CnabOcorrenciaTable, findOcorrencia } from '@cnab/type/cnab-ocorrencia'
import { isValidOcorrenciaCode } from '@cnab/utils/ocorrencia-parser'

const tables: Array<[string, string, CnabOcorrenciaTable]> = []
for (const [bank, tablesByFormat] of Object.entries(CNAB_OCORRENCIA_TABLES)) {
  for (const [format, table] of Object.entries(tablesByFormat)) {
    tables.push([bank, format, table])
  }
}

describe('cnab-ocorrencia-tables', (): void => {
  it.each(tables)('given the ocorrencia table of %s cnab%s when searching its codes then finds each one in a single category', (_bank: string, _format: string, table: CnabOcorrenciaTable): void => {
    // Given
    const codes: string[] = []
    for (const descriptionByCode of Object.values(table)) {
      codes.push(...Object.keys(descriptionByCode))
    }

    // When
    const missingCodes = codes.filter(code => findOcorrencia(table, code) == null)
    const malformedCodes = codes.filter(code => !isValidOcorrenciaCode(code))

    // Then
    expect(codes.length).toBeGreaterThan(0)
    expect(missingCodes).toEqual([])
    expect(malformedCodes).toEqual([])
  })
})
