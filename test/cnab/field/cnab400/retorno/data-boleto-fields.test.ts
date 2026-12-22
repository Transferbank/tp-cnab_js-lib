import { describe, it, expect } from '@jest/globals'
import { CnabFieldClass } from '@cnab/type/cnab-field'
import { cnab400RetornoLineStub, getFieldRange, replaceLineRange } from '@test/test-utils'
import { DataDeOcorrenciaBoletoField } from '@cnab/field/cnab400/retorno/data-de-ocorrencia-boleto-field'
import { DataDeCreditoBoletoField } from '@cnab/field/cnab400/retorno/data-de-credito-boleto-field'

const cases: Array<[string, CnabFieldClass<Date>, [number, number]]> = [
  ['DataDeOcorrenciaBoletoField', DataDeOcorrenciaBoletoField, [111, 116]],
  ['DataDeCreditoBoletoField', DataDeCreditoBoletoField, [296, 301]]
]

describe.each(cases)('%s', (_: string, FieldClass: CnabFieldClass<Date>, range: [number, number]): void => {
  it('given a date in DDMMYY format when reading the field then returns the corresponding date', (): void => {
    // Given
    const date = '030626'
    const registroDetalhe = replaceLineRange(cnab400RetornoLineStub('1'), range, date)
    const field = new FieldClass(registroDetalhe, 1)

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
    const field = new DataDeCreditoBoletoField(cnab400RetornoLineStub('0'), 1)

    // When
    const shouldValidate = field.shouldValidate()

    // Then
    expect(shouldValidate).toBe(false)
  })

  it('given a date when writing then fills only the range of the field', (): void => {
    // Given
    const registroDetalhe = cnab400RetornoLineStub('1')
    const range = getFieldRange(DataDeCreditoBoletoField)
    const field = new DataDeCreditoBoletoField(registroDetalhe, 1)

    // When
    const line = field.write(registroDetalhe, new Date(2026, 5, 3))

    // Then
    expect(line).toBe(replaceLineRange(registroDetalhe, range, '030626'))
  })
})
