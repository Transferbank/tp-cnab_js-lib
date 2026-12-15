import { CodigoDeDesconto2BoletoField } from '@cnab/bank/banco-do-brasil/cnab/cnab240/field/codigo-de-desconto-2-boleto-field'
import { CnabNumberedLine } from '@cnab/type/cnab-field'
import { CnabValidationResult } from '@cnab/type/cnab-validation-result'
import { CnabFieldErrorCode, CnabGenericFieldError } from '@cnab/type/cnab-validation-error'

export class CodigoDeDesconto3BoletoField extends CodigoDeDesconto2BoletoField {
  private readonly MOVIMENTO_RANGE: [number, number] = [16, 17]
  private readonly ENTRADA_DE_TITULO = '01'
  readonly fieldKey: string = 'codigo_de_desconto_3'
  readonly range: [number, number] = [42, 42]

  validateInGroup(lines: CnabNumberedLine[], lineResult: CnabValidationResult): CnabValidationResult {
    const result = super.validateInGroup(lines, lineResult)
    const codigo = this.readInGroup(lines)
    const registersBoleto = this.extractRange(this.MOVIMENTO_RANGE) == this.ENTRADA_DE_TITULO
    if (!result.isValid || codigo == null || !registersBoleto) {
      return result
    }

    const codigoDeDesconto2 = this.readFieldInGroup(lines, CodigoDeDesconto2BoletoField)
    if (codigoDeDesconto2 != null) {
      return result
    }

    return {
      isValid: false,
      errors: [
        new CnabGenericFieldError({
          message: `Campo código de desconto inválido: código ${codigo} informado sem o código do segundo desconto`,
          lineNumber: this.lineNumber,
          fieldKey: this.fieldKey,
          range: this.range,
          code: CnabFieldErrorCode.MISSING_PREVIOUS_DESCONTO
        })
      ]
    }
  }
}
