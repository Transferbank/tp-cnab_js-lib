import { describe, it, expect } from '@jest/globals'
import { cnab400RetornoLineStub, getFieldRange, replaceLineRange } from '@test/test-utils'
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

  it('given a code when writing then fills only the range of the field', (): void => {
    // Given
    const codigoDeLiquidacao = '06'
    const registroDetalhe = cnab400RetornoLineStub('1')
    const field = new CodigoDeOcorrenciaBoletoField(registroDetalhe, 1)

    // When
    const line = field.write(registroDetalhe, codigoDeLiquidacao)

    // Then
    expect(line).toBe(replaceLineRange(registroDetalhe, getFieldRange(CodigoDeOcorrenciaBoletoField), codigoDeLiquidacao))
  })
})
