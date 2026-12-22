import { describe, it, expect } from '@jest/globals'
import { CnabFieldErrorCode } from '@cnab/type/cnab-validation-error'
import { OcorrenciaCodeBoletoField } from '@cnab/field/ocorrencia-code-boleto-field'

class OcorrenciaCodeBoletoFieldStub extends OcorrenciaCodeBoletoField {
  readonly range: [number, number] = [1, 2]

  shouldValidate(): boolean {
    return true
  }
}

describe('OcorrenciaCodeBoletoField', (): void => {
  it('given a código de ocorrência with a letter when validating the field then accepts it', (): void => {
    // Given
    const field = new OcorrenciaCodeBoletoFieldStub('A4', 1)

    // When
    const result = field.validate()

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
  })

  it.each([
    ['blank', '  '],
    ['with an invalid character', '6#']
  ])('given a código de ocorrência %s when validating the field then returns field error', (_: string, code: string): void => {
    // Given
    const field = new OcorrenciaCodeBoletoFieldStub(code, 1)

    // When
    const result = field.validate()

    // Then
    expect(result).toMatchObject({
      isValid: false,
      errors: [{ code: CnabFieldErrorCode.INVALID_FORMAT, lineNumber: 1, fieldKey: 'codigo_de_ocorrencia', range: [1, 2] }]
    })
  })
})
