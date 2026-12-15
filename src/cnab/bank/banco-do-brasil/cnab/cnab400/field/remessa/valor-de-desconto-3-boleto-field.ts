import { ValorDeDesconto2BoletoField } from '@cnab/bank/banco-do-brasil/cnab/cnab400/field/remessa/valor-de-desconto-2-boleto-field'
import { CnabNumberedLine } from '@cnab/type/cnab-field'
import { CnabValidationResult } from '@cnab/type/cnab-validation-result'
import { missingPreviousDescontoResult } from '@cnab/validators/missing-previous-desconto-result'

export class ValorDeDesconto3BoletoField extends ValorDeDesconto2BoletoField {
  readonly fieldKey: string = 'valor_de_desconto_3'
  readonly range: [number, number] = [33, 49]

  validateInGroup(lines: CnabNumberedLine[], lineResult: CnabValidationResult): CnabValidationResult {
    const result = super.validateInGroup(lines, lineResult)
    if (!result.isValid || this.readInGroup(lines) == null || !this.registersBoletoWithDesconto(lines)) {
      return result
    }

    const valorDeDesconto2 = this.readFieldInGroup(lines, ValorDeDesconto2BoletoField)
    return valorDeDesconto2 == null ? missingPreviousDescontoResult(this, this.lineNumber, 'segundo') : result
  }
}
