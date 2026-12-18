import { CnabFieldClass } from '@cnab/type/cnab-field'
import { describe, it, expect } from '@jest/globals'
import { CNAB_REMESSA_BANK_SCHEMAS } from '@cnab/bank/cnab-remessa-bank-schemas'
import { CNAB_RETORNO_BANK_SCHEMAS } from '@cnab/bank/cnab-retorno-bank-schemas'

describe('cnab-bank-schemas', (): void => {
  it('given schema registry when reading declared fields then each field matches its line type', (): void => {
    // Given
    const declaredFields: Array<[string, CnabFieldClass]> = []
    for (const registry of [CNAB_REMESSA_BANK_SCHEMAS, CNAB_RETORNO_BANK_SCHEMAS]) {
      for (const schemasByFormat of Object.values(registry)) {
        for (const schema of Object.values(schemasByFormat)) {
          for (const lineSchema of schema.lineSchemas) {
            for (const field of lineSchema.fields) {
              declaredFields.push([lineSchema.fieldType, field])
            }
          }
        }
      }
    }

    // When
    const mismatchedFields = declaredFields.filter(
      ([fieldType, field]) => field.fieldType !== fieldType
    )

    // Then
    expect(declaredFields.length).toBeGreaterThan(0)
    expect(mismatchedFields).toEqual([])
  })
})
