import { CnabField } from '@cnab/type/cnab-field'
import { CnabFieldErrorCode, CnabGenericFieldError } from '@cnab/type/cnab-validation-error'
import { CnabValidationResult } from '@cnab/type/cnab-validation-result'

export function missingPreviousDescontoResult(
  { fieldKey, range }: Pick<CnabField<unknown>, 'fieldKey' | 'range'>,
  lineNumber: number,
  previousDescontoLabel: string
): CnabValidationResult {
  return {
    isValid: false,
    errors: [
      new CnabGenericFieldError({
        message: `Campo ${fieldKey} inválido: desconto informado sem o ${previousDescontoLabel} desconto`,
        lineNumber,
        fieldKey,
        range,
        code: CnabFieldErrorCode.MISSING_PREVIOUS_DESCONTO
      })
    ]
  }
}
