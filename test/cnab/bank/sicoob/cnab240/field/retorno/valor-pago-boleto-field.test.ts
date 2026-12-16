import { describe, it, expect } from '@jest/globals'
import { cnab240RetornoLineStub, getFieldRange, replaceLineRange } from '@test/test-utils'
import { CodigoDeOcorrenciaBoletoField } from '@cnab/field/cnab240/retorno/codigo-de-ocorrencia-boleto-field'
import { ValorPagoBoletoField } from '@cnab/bank/sicoob/cnab/cnab240/field/retorno/valor-pago-boleto-field'

describe('Sicoob ValorPagoBoletoField', (): void => {
  it('given a baixa por protesto that repeats the valor do título when reading then does not take it as a payment', (): void => {
    // Given
    const baixaPorProtesto = replaceLineRange(cnab240RetornoLineStub('3', 'U'), getFieldRange(CodigoDeOcorrenciaBoletoField), '25')
    const line = replaceLineRange(baixaPorProtesto, getFieldRange(ValorPagoBoletoField), '000000000025000')

    // When
    const shouldValidate = new ValorPagoBoletoField(line, 1).shouldValidate()

    // Then
    expect(shouldValidate).toBe(false)
  })
})
