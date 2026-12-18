import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { DataDeDesconto2BoletoField as Cnab400DataDeDesconto2BoletoField } from '@cnab/field/cnab400/remessa/data-de-desconto-2-boleto-field'

export class DataDeDesconto2BoletoField extends Cnab400DataDeDesconto2BoletoField {
  static readonly bank = CnabBank.BRADESCO
  static readonly format = CnabFormat.CNAB400
  readonly range: [number, number] = [322, 327]
  protected readonly recordType: string = '2'
}
