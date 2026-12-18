import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { ValorDeDesconto2BoletoField as Cnab400ValorDeDesconto2BoletoField } from '@cnab/field/cnab400/remessa/valor-de-desconto-2-boleto-field'
import { CnabNumberedLine } from '@cnab/type/cnab-field'
import { CnabValidationResult } from '@cnab/type/cnab-validation-result'
import { Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'
import { ValorDeDesconto1BoletoField } from '@cnab/bank/sicredi/cnab/cnab400/field/remessa/valor-de-desconto-1-boleto-field'
import { missingPreviousDescontoResult } from '@cnab/validators/missing-previous-desconto-result'

export class ValorDeDesconto2BoletoField extends Cnab400ValorDeDesconto2BoletoField {
  static readonly bank = CnabBank.SICREDI
  static readonly format = CnabFormat.CNAB400
  private readonly INSTRUCAO_RANGE: [number, number] = [109, 110]
  private readonly CADASTRO_DE_TITULO = '01'
  readonly range: [number, number] = [61, 73]
  protected readonly recordType: string = '7'

  validateInGroup(lines: CnabNumberedLine[], lineResult: CnabValidationResult): CnabValidationResult {
    if (!lineResult.isValid || this.value == null || !this.registersBoleto(lines)) {
      return lineResult
    }

    const valorDeDesconto1 = this.readFieldInGroup(lines, ValorDeDesconto1BoletoField)
    return valorDeDesconto1 == null ? missingPreviousDescontoResult(this, this.lineNumber, 'primeiro') : lineResult
  }

  private registersBoleto(lines: CnabNumberedLine[]): boolean {
    const registro1 = lines.find(({ rawLine }) => Cnab400LineTypeChecker.isDetalhe(rawLine, '1'))
    if (registro1 == null) {
      return false
    }
    const [start, end] = this.INSTRUCAO_RANGE
    return registro1.rawLine.substring(start - 1, end) === this.CADASTRO_DE_TITULO
  }
}
