import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CnabField } from '@cnab/type/cnab-field'
import { CnabFieldType } from '@cnab/type/cnab-field-type'
import { CnabValidationResult } from '@cnab/type/cnab-validation-result'
import { CnabFieldErrorCode, CnabGenericFieldError } from '@cnab/type/cnab-validation-error'
import { CnabFieldBankNotConfiguredException } from '@cnab/exception/cnab-exception'

export abstract class CodeTableBoletoField extends CnabField<string> {
  static readonly fieldType = CnabFieldType.BOLETO
  protected abstract readonly fieldName: string

  protected abstract findCodes(bank: CnabBank, format: CnabFormat): Record<string, unknown> | undefined

  protected performValidation(): CnabValidationResult {
    const { bank, format } = this.constructor as typeof CnabField<string>
    if (bank == null || format == null) {
      throw new CnabFieldBankNotConfiguredException(this.fieldKey)
    }

    const codigo = this.value
    if (codigo == null) {
      return { isValid: true, errors: [] }
    }

    const codes = this.findCodes(bank, format)
    if (codes == null || codes[codigo] != null) {
      return { isValid: true, errors: [] }
    }

    return {
      isValid: false,
      errors: [
        new CnabGenericFieldError({
          message: `Campo ${this.fieldName} inválido: código ${codigo} não existe na tabela do banco`,
          lineNumber: this.lineNumber,
          fieldKey: this.fieldKey,
          range: this.range,
          code: CnabFieldErrorCode.CODE_NOT_IN_TABLE
        })
      ]
    }
  }

  protected parseValue(rawValue: string): string {
    return rawValue
  }
}
