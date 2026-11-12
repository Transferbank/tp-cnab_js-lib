import { describe, it, expect } from '@jest/globals'
import { CnabFieldErrorCode } from '@cnab/type/cnab-validation-error'
import { cnab240RetornoLineStub, getFieldRange, replaceLineRange } from '@test/test-utils'
import { CodigoDeOcorrenciaBoletoField } from '@cnab/field/cnab240/retorno/codigo-de-ocorrencia-boleto-field'

describe('CodigoDeOcorrenciaBoletoField', (): void => {
  it.each([
    ['digits', '06'],
    ['a letter and a digit', 'A4']
  ])('given segment T with a code of %s when reading the field then returns Código de Ocorrência', (_: string, code: string): void => {
    // Given
    const segmentoT = replaceLineRange(cnab240RetornoLineStub('3', 'T'), [16, 17], code)
    const field = new CodigoDeOcorrenciaBoletoField(segmentoT, 1)

    // When
    const shouldValidate = field.shouldValidate()
    const result = field.validate()

    // Then
    expect(shouldValidate).toBe(true)
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(field.value).toBe(code)
  })

  it('given segment U when reading the field then ignores the código de Ocorrência', (): void => {
    // Given
    const field = new CodigoDeOcorrenciaBoletoField(cnab240RetornoLineStub('3', 'U'), 1)

    // When
    const shouldValidate = field.shouldValidate()

    // Then
    expect(shouldValidate).toBe(false)
  })

  it.each([
    ['blank', '  '],
    ['invalid character', '6#']
  ])('given a segment T line with %s code when validating then returns field error', (_: string, code: string): void => {
    // Given
    const range = getFieldRange(CodigoDeOcorrenciaBoletoField)
    const segmentoT = replaceLineRange(cnab240RetornoLineStub('3', 'T'), range, code)
    const field = new CodigoDeOcorrenciaBoletoField(segmentoT, 1)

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
