import { CnabField } from '@cnab/type/cnab-field'
import { CnabFieldType } from '@cnab/type/cnab-field-type'
import { CnabValidationResult } from '@cnab/type/cnab-validation-result'
import { CnabFieldErrorCode, CnabGenericFieldError } from '@cnab/type/cnab-validation-error'
import { isDigitsOnly } from '@cnab/utils/document-parser'

export abstract class OcorrenciaCodeBoletoField extends CnabField<string> {
  static readonly fieldType = CnabFieldType.BOLETO
  readonly fieldKey = 'codigo_de_ocorrencia'

  protected performValidation(): CnabValidationResult {
    const codigo = this.value
    if (codigo != null && codigo.length === 2 && isDigitsOnly(codigo)) {
      return { isValid: true, errors: [] }
    }

    return {
      isValid: false,
      errors: [
        new CnabGenericFieldError({
          message: 'Campo código de ocorrência inválido: deve conter 2 dígitos numéricos',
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

import { CnabField } from '@cnab/type/cnab-field'
import { CnabFieldType } from '@cnab/type/cnab-field-type'
import { CnabValidationResult } from '@cnab/type/cnab-validation-result'
import { CnabFieldErrorCode, CnabGenericFieldError } from '@cnab/type/cnab-validation-error'
import { isDigitsOnly } from '@cnab/utils/document-parser'

export abstract class OcorrenciaCodeBoletoField extends CnabField<string> {
  static readonly fieldType = CnabFieldType.BOLETO
  readonly fieldKey = 'codigo_de_ocorrencia'

  protected performValidation(): CnabValidationResult {
    const codigo = this.value
    if (codigo != null && codigo.length == 2 && isDigitsOnly(codigo)) {
      return { isValid: true, errors: [] }
    }

    return {
      isValid: false,
      errors: [
        new CnabGenericFieldError({
          message: 'Campo código de ocorrência inválido: deve conter 2 dígitos numéricos',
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
