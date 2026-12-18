import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { DataDeDesconto2BoletoField as Cnab240DataDeDesconto2BoletoField } from '@cnab/field/cnab240/remessa/data-de-desconto-2-boleto-field'

export class DataDeDesconto2BoletoField extends Cnab240DataDeDesconto2BoletoField {
  static readonly bank = CnabBank.SANTANDER
  static readonly format = CnabFormat.CNAB240
}
