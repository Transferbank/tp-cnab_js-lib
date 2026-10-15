import { CnabField } from '@cnab/type/cnab-field'
import { CnabFieldType } from '@cnab/type/cnab-field-type'
import { CnabValidationResult } from '@cnab/type/cnab-validation-result'
import { CnabFieldErrorCode, CnabGenericFieldError } from '@cnab/type/cnab-validation-error'
import { isValidOcorrenciaCode } from '@cnab/utils/ocorrencia-parser'

export abstract class OcorrenciaCodeBoletoField extends CnabField<string> {
  static readonly fieldType = CnabFieldType.BOLETO
  readonly fieldKey = 'codigo_de_ocorrencia'

  protected performValidation(): CnabValidationResult {
    const codigo = this.value
    if (codigo != null && isValidOcorrenciaCode(codigo)) {
      return { isValid: true, errors: [] }
    }

    return {
      isValid: false,
      errors: [
        new CnabGenericFieldError({
          message: 'Campo código de ocorrência inválido: deve conter 2 letras maiúsculas ou dígitos',
          lineNumber: this.lineNumber,
          fieldKey: this.fieldKey,
          range: this.range,
          code: CnabFieldErrorCode.INVALID_FORMAT
        })
      ]
    }
  }

  protected parseValue(rawValue: string): string {
    return rawValue
  }
}
