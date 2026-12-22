import { describe, it, expect } from '@jest/globals'
import { cnab400RetornoLineStub, replaceLineRange } from '@test/test-utils'
import { CodigoDeOcorrenciaBoletoField } from '@cnab/field/cnab400/retorno/codigo-de-ocorrencia-boleto-field'

describe('CodigoDeOcorrenciaBoletoField', (): void => {
  it('given a detail record when reading the field then returns código de Ocorrência', (): void => {
    // Given
    const codigoDeLiquidacao = '06'
    const registroDetalhe = replaceLineRange(cnab400RetornoLineStub('1'), [109, 110], codigoDeLiquidacao)
    const field = new CodigoDeOcorrenciaBoletoField(registroDetalhe, 1)

    // When
    const shouldValidate = field.shouldValidate()
    const result = field.validate()

    // Then
    expect(shouldValidate).toBe(true)
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(field.value).toBe(codigoDeLiquidacao)
  })
})
