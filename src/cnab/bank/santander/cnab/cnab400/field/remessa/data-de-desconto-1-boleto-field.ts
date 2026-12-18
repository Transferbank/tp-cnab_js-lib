import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { DataDeDesconto1BoletoField as Cnab400DataDeDesconto1BoletoField } from '@cnab/field/cnab400/remessa/data-de-desconto-1-boleto-field'

export class DataDeDesconto1BoletoField extends Cnab400DataDeDesconto1BoletoField {
  static readonly bank = CnabBank.SANTANDER
  static readonly format = CnabFormat.CNAB400
}
