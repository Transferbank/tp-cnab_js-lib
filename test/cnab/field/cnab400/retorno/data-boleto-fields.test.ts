import { describe, it, expect } from '@jest/globals'
import { CnabFieldClass } from '@cnab/type/cnab-field'
<<<<<<< HEAD
import { cnab400RetornoLineStub, replaceLineRange } from '@test/test-utils'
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
=======
import { CnabGenericFieldError } from '@cnab/type/cnab-validation-error'
import { cnab400RetornoLine, replaceLineRange } from '@test/test-utils'
import { DataDeOcorrenciaBoletoField } from '@cnab/field/cnab400/retorno/data-de-ocorrencia-boleto-field'
import { DataDeCreditoBoletoField } from '@cnab/field/cnab400/retorno/data-de-credito-boleto-field'

const cases: Array<[string, CnabFieldClass<Date>, [number, number]]> = [
  ['DataDeOcorrenciaBoletoField', DataDeOcorrenciaBoletoField, [111, 116]],
  ['DataDeCreditoBoletoField', DataDeCreditoBoletoField, [296, 301]]
]

describe.each(cases)('%s', (_: string, FieldClass: CnabFieldClass<Date>, range: [number, number]): void => {
  it('given a filled date in a detail record when reading then returns it', (): void => {
    // Given
    const field = new FieldClass(replaceLineRange(cnab400RetornoLine('1'), range as [number, number], '030626'), 1)
>>>>>>> 19e5b9405 (test: cnab400RetornoLine em test-utils e um teste de leitura por campo do lote de validação CNAB400)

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
})
