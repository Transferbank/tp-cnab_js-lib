import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { DataDeDesconto3BoletoField as Cnab400DataDeDesconto3BoletoField } from '@cnab/field/cnab400/data-de-desconto-3-boleto-field'

export class DataDeDesconto3BoletoField extends Cnab400DataDeDesconto3BoletoField {
  static readonly bank = CnabBank.BRADESCO
  static readonly format = CnabFormat.CNAB400
  readonly range: [number, number] = [341, 346]
  protected readonly recordType: string = '2'
}
