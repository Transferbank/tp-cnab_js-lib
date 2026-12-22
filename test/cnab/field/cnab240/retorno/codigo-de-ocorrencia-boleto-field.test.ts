import { describe, it, expect } from '@jest/globals'
import { cnab240RetornoLineStub, replaceLineRange } from '@test/test-utils'
import { CodigoDeOcorrenciaBoletoField } from '@cnab/field/cnab240/retorno/codigo-de-ocorrencia-boleto-field'

describe('CodigoDeOcorrenciaBoletoField', (): void => {
  it('given segment T when reading the field then returns Código de Ocorrência', (): void => {
    // Given
    const codigoDeLiquidacao = '06'
    const segmentoT = replaceLineRange(cnab240RetornoLineStub('3', 'T'), [16, 17], codigoDeLiquidacao)
    const field = new CodigoDeOcorrenciaBoletoField(segmentoT, 1)

    // When
    const shouldValidate = field.shouldValidate()
    const result = field.validate()

    // Then
    expect(shouldValidate).toBe(true)
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(field.value).toBe(codigoDeLiquidacao)
  })

  it('given segment U when reading the field then ignores the código de Ocorrência', (): void => {
    // Given
    const field = new CodigoDeOcorrenciaBoletoField(cnab240RetornoLineStub('3', 'U'), 1)

    // When
    const shouldValidate = field.shouldValidate()

    // Then
    expect(shouldValidate).toBe(false)
  })
})
