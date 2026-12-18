import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CodigoDeDesconto2BoletoField as Cnab240CodigoDeDesconto2BoletoField } from '@cnab/field/cnab240/remessa/codigo-de-desconto-2-boleto-field'
import { CnabNumberedLine } from '@cnab/type/cnab-field'
import { CnabValidationResult } from '@cnab/type/cnab-validation-result'
import { EspecieDoTituloBoletoField } from '@cnab/bank/banco-do-brasil/cnab/cnab240/field/remessa/especie-do-titulo-boleto-field'
import { CodigoDeDesconto1BoletoField } from '@cnab/bank/banco-do-brasil/cnab/cnab240/field/remessa/codigo-de-desconto-1-boleto-field'
import { CnabFieldErrorCode, CnabGenericFieldError } from '@cnab/type/cnab-validation-error'

export class CodigoDeDesconto2BoletoField extends Cnab240CodigoDeDesconto2BoletoField {
  static readonly bank = CnabBank.BANCODOBRASIL
  static readonly format = CnabFormat.CNAB240
  private readonly ESPECIES_WITHOUT_DESCONTO = ['31', '32']

  validateInGroup(lines: CnabNumberedLine[], lineResult: CnabValidationResult): CnabValidationResult {
    const especie = this.readFieldInGroup(lines, EspecieDoTituloBoletoField)
    if (especie != null && this.ESPECIES_WITHOUT_DESCONTO.includes(especie)) {
      return { isValid: true, errors: [] }
    }

    const codigo = this.value
    if (!lineResult.isValid || codigo == null) {
      return lineResult
    }

    const codigoDeDesconto1 = this.readFieldInGroup(lines, CodigoDeDesconto1BoletoField)
    if (codigo === codigoDeDesconto1) {
      return lineResult
    }

    return {
      isValid: false,
      errors: [
        new CnabGenericFieldError({
          message: `Campo código de desconto inválido: código ${codigo} diferente do código do primeiro desconto`,
          lineNumber: this.lineNumber,
          fieldKey: this.fieldKey,
          range: this.range,
          code: CnabFieldErrorCode.DESCONTO_CODE_MISMATCH
        })
      ]
    }
  }

  readInGroup(lines: CnabNumberedLine[]): string | null {
    const especie = this.readFieldInGroup(lines, EspecieDoTituloBoletoField)
    if (especie != null && this.ESPECIES_WITHOUT_DESCONTO.includes(especie)) {
      return null
    }
    return this.value
  }
}
