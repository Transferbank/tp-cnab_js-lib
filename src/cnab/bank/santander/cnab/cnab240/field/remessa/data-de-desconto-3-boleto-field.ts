import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { DataDeDesconto3BoletoField as Cnab240DataDeDesconto3BoletoField } from '@cnab/field/cnab240/remessa/data-de-desconto-3-boleto-field'

export class DataDeDesconto3BoletoField extends Cnab240DataDeDesconto3BoletoField {
  static readonly bank = CnabBank.SANTANDER
  static readonly format = CnabFormat.CNAB240
}
