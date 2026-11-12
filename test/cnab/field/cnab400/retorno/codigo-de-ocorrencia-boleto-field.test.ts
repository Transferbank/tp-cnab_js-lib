import { describe, it, expect } from '@jest/globals'
import { CnabFieldErrorCode } from '@cnab/type/cnab-validation-error'
import { cnab400RetornoLineStub, getFieldRange, replaceLineRange } from '@test/test-utils'
import { CodigoDeOcorrenciaBoletoField } from '@cnab/field/cnab400/retorno/codigo-de-ocorrencia-boleto-field'

describe('CodigoDeOcorrenciaBoletoField', (): void => {
  it.each([
    ['digits', '06'],
    ['a letter and a digit', 'P1']
  ])('given a detail record with a code of %s when reading the field then returns código de Ocorrência', (_: string, code: string): void => {
    // Given
    const registroDetalhe = replaceLineRange(cnab400RetornoLineStub('1'), [109, 110], code)
    const field = new CodigoDeOcorrenciaBoletoField(registroDetalhe, 1)

    // When
    const shouldValidate = field.shouldValidate()
    const result = field.validate()

    // Then
    expect(shouldValidate).toBe(true)
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(field.value).toBe(code)
  })

  it.each([
    ['blank', '  '],
    ['invalid character', '6#']
  ])('given a detail record with %s code when validating then returns field error', (_: string, code: string): void => {
    // Given
    const range = getFieldRange(CodigoDeOcorrenciaBoletoField)
    const registroDetalhe = replaceLineRange(cnab400RetornoLineStub('1'), range, code)
    const field = new CodigoDeOcorrenciaBoletoField(registroDetalhe, 1)

    // When
    const result = field.validate()

    // Then
    expect(result).toMatchObject({
      isValid: false,
      errors: [
        {
          code: CnabFieldErrorCode.INVALID_FORMAT,
          lineNumber: 1,
          fieldKey: 'codigo_de_ocorrencia',
          range
        }
      ]
    })
  })
})
