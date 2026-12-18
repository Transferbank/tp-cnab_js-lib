import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { ValorDeDesconto2BoletoField as Cnab400ValorDeDesconto2BoletoField } from '@cnab/field/cnab400/remessa/valor-de-desconto-2-boleto-field'
import { DataDeDesconto2BoletoField } from '@cnab/bank/santander/cnab/cnab400/field/remessa/data-de-desconto-2-boleto-field'
import { blankIfZeros } from '@cnab/utils/phone-parser'

export class ValorDeDesconto2BoletoField extends Cnab400ValorDeDesconto2BoletoField {
  static readonly bank = CnabBank.SANTANDER
  static readonly format = CnabFormat.CNAB400
  private readonly WITHOUT_VALOR = ''
  readonly range: [number, number] = [206, 218]
  protected readonly recordType: string = '1'

  protected extractRawValue(): string {
    const dataDeDesconto2Range = new DataDeDesconto2BoletoField(this.rawLine, this.lineNumber).range
    const dataDeDesconto2 = blankIfZeros(this.extractRange(dataDeDesconto2Range))
    if (dataDeDesconto2 === '') {
      return this.WITHOUT_VALOR
    }
    return super.extractRawValue()
  }
}
