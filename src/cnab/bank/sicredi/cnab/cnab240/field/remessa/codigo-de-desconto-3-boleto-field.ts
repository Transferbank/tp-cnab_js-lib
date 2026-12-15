import { CodigoDeDesconto2BoletoField } from '@cnab/bank/sicredi/cnab/cnab240/field/remessa/codigo-de-desconto-2-boleto-field'
import { CnabNumberedLine } from '@cnab/type/cnab-field'
import { CnabValidationResult } from '@cnab/type/cnab-validation-result'
import { missingPreviousDescontoResult } from '@cnab/validators/missing-previous-desconto-result'

export class CodigoDeDesconto3BoletoField extends CodigoDeDesconto2BoletoField {
  readonly fieldKey: string = 'codigo_de_desconto_3'
  readonly range: [number, number] = [42, 42]

  validateInGroup(lines: CnabNumberedLine[], lineResult: CnabValidationResult): CnabValidationResult {
    const result = super.validateInGroup(lines, lineResult)
    if (!result.isValid || this.value == null || !this.registersBoleto()) {
      return result
    }

    const codigoDeDesconto2 = this.readFieldInGroup(lines, CodigoDeDesconto2BoletoField)
    return codigoDeDesconto2 == null ? missingPreviousDescontoResult(this, this.lineNumber, 'segundo') : result
  }
}
