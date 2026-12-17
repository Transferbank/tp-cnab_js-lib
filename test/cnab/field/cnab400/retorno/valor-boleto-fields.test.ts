import { describe, it, expect } from '@jest/globals'
import { CnabFieldClass } from '@cnab/type/cnab-field'
import { cnab400RetornoLineStub, getFieldRange, replaceLineRange } from '@test/test-utils'
import { ValorTituloBoletoField } from '@cnab/field/cnab400/retorno/valor-titulo-boleto-field'
import { ValorPagoBoletoField } from '@cnab/field/cnab400/retorno/valor-pago-boleto-field'
import { JurosMultaBoletoField } from '@cnab/field/cnab400/retorno/juros-multa-boleto-field'
import { JurosPagosBoletoField } from '@cnab/field/cnab400/retorno/juros-pagos-boleto-field'
import { MultaPagaBoletoField } from '@cnab/field/cnab400/retorno/multa-paga-boleto-field'

const cases: Array<[string, CnabFieldClass<number>, [number, number]]> = [
  ['ValorTituloBoletoField', ValorTituloBoletoField, [153, 165]],
  ['ValorPagoBoletoField', ValorPagoBoletoField, [254, 266]],
  ['JurosMultaBoletoField', JurosMultaBoletoField, [267, 279]],
  ['JurosPagosBoletoField', JurosPagosBoletoField, [267, 279]],
  ['MultaPagaBoletoField', MultaPagaBoletoField, [280, 292]]
]

describe.each(cases)('%s', (_: string, FieldClass: CnabFieldClass<number>, range: [number, number]): void => {
  it('given a filled amount in a detail record when reading then returns it in reais', (): void => {
    // Given
    const amount = '0000000123456'
    const registroDetalhe = replaceLineRange(cnab400RetornoLineStub('1'), range, amount)
    const field = new FieldClass(registroDetalhe, 1)

    // When
    const shouldValidate = field.shouldValidate()
    const result = field.validate()

    // Then
    expect(shouldValidate).toBe(true)
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(field.value).toBe(1234.56)
  })
})

describe('ValorBoletoField', (): void => {
  it('given a header record when checking then does not read the field', (): void => {
    // Given
    const field = new ValorPagoBoletoField(cnab400RetornoLineStub('0'), 1)

    // When
    const shouldValidate = field.shouldValidate()

    // Then
    expect(shouldValidate).toBe(false)
  })

  it('given an amount in reais when writing then fills only the range of the field', (): void => {
    // Given
    const registroDetalhe = cnab400RetornoLineStub('1')
    const range = getFieldRange(ValorPagoBoletoField)
    const field = new ValorPagoBoletoField(registroDetalhe, 1)

    // When
    const line = field.write(registroDetalhe, 1234.56)

    // Then
    expect(line).toBe(replaceLineRange(registroDetalhe, range, '0000000123456'))
  })
})
