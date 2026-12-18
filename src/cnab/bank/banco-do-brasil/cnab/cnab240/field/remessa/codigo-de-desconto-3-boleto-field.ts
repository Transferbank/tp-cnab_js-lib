import { CodigoDeDesconto2BoletoField } from '@cnab/bank/banco-do-brasil/cnab/cnab240/field/remessa/codigo-de-desconto-2-boleto-field'
import { CnabNumberedLine } from '@cnab/type/cnab-field'
import { CnabValidationResult } from '@cnab/type/cnab-validation-result'
import { missingPreviousDescontoResult } from '@cnab/validators/missing-previous-desconto-result'

export class CodigoDeDesconto3BoletoField extends CodigoDeDesconto2BoletoField {
  private readonly MOVIMENTO_RANGE: [number, number] = [16, 17]
  private readonly ENTRADA_DE_TITULO = '01'
  readonly fieldKey: string = 'codigo_de_desconto_3'
  readonly range: [number, number] = [42, 42]

  validateInGroup(lines: CnabNumberedLine[], lineResult: CnabValidationResult): CnabValidationResult {
    const result = super.validateInGroup(lines, lineResult)
    const codigo = this.readInGroup(lines)
    const registersBoleto = this.extractRange(this.MOVIMENTO_RANGE) === this.ENTRADA_DE_TITULO
    if (!result.isValid || codigo == null || !registersBoleto) {
      return result
    }

    const codigoDeDesconto2 = this.readFieldInGroup(lines, CodigoDeDesconto2BoletoField)
    return codigoDeDesconto2 == null ? missingPreviousDescontoResult(this, this.lineNumber, 'segundo') : result
  }
}
