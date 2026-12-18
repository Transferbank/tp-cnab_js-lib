import { describe, it, expect } from '@jest/globals'
import { CnabFieldClass } from '@cnab/type/cnab-field'
import { cnab240RetornoLineStub, replaceLineRange } from '@test/test-utils'
import { DataDeOcorrenciaBoletoField } from '@cnab/field/cnab240/retorno/data-de-ocorrencia-boleto-field'
import { DataDeCreditoBoletoField } from '@cnab/field/cnab240/retorno/data-de-credito-boleto-field'

const cases: Array<[string, CnabFieldClass<Date>, [number, number]]> = [
  ['DataDeOcorrenciaBoletoField', DataDeOcorrenciaBoletoField, [138, 145]],
  ['DataDeCreditoBoletoField', DataDeCreditoBoletoField, [146, 153]]
]

describe.each(cases)('%s', (_: string, FieldClass: CnabFieldClass<Date>, range: [number, number]): void => {
  it('given a date in DDMMYY format when reading the field then returns the corresponding date', (): void => {
    // Given
    const date = '03062026'
    const segmentoU = replaceLineRange(cnab240RetornoLineStub('3', 'U'), range, date)
    const field = new FieldClass(segmentoU, 1)

    // When
    const shouldValidate = field.shouldValidate()
    const result = field.validate()

    // Then
    expect(shouldValidate).toBe(true)
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(field.value).toEqual(new Date(2026, 5, 3))
  })
})

describe('DataBoletoField', (): void => {
  it('given a header record when reading then ignores the field', (): void => {
    // Given
    const field = new DataDeCreditoBoletoField(cnab240RetornoLineStub('3', 'T'), 1)

    // When
    const shouldValidate = field.shouldValidate()

    // Then
    expect(shouldValidate).toBe(false)
  })
})
