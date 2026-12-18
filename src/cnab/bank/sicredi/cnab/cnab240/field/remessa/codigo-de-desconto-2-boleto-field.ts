import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CodigoDeDesconto2BoletoField as Cnab240CodigoDeDesconto2BoletoField } from '@cnab/field/cnab240/remessa/codigo-de-desconto-2-boleto-field'
import { CnabNumberedLine } from '@cnab/type/cnab-field'
import { CnabValidationResult } from '@cnab/type/cnab-validation-result'
import { CodigoDeDesconto1BoletoField } from '@cnab/bank/sicredi/cnab/cnab240/field/remessa/codigo-de-desconto-1-boleto-field'
import { missingPreviousDescontoResult } from '@cnab/validators/missing-previous-desconto-result'

export class CodigoDeDesconto2BoletoField extends Cnab240CodigoDeDesconto2BoletoField {
  static readonly bank = CnabBank.SICREDI
  static readonly format = CnabFormat.CNAB240
  private readonly MOVIMENTO_RANGE: [number, number] = [16, 17]
  private readonly ENTRADA_DE_TITULO = '01'

  validateInGroup(lines: CnabNumberedLine[], lineResult: CnabValidationResult): CnabValidationResult {
    if (!lineResult.isValid || this.value == null || !this.registersBoleto()) {
      return lineResult
    }

    const codigoDeDesconto1 = this.readFieldInGroup(lines, CodigoDeDesconto1BoletoField)
    return codigoDeDesconto1 == null ? missingPreviousDescontoResult(this, this.lineNumber, 'primeiro') : lineResult
  }

  protected registersBoleto(): boolean {
    return this.extractRange(this.MOVIMENTO_RANGE) === this.ENTRADA_DE_TITULO
  }
}
