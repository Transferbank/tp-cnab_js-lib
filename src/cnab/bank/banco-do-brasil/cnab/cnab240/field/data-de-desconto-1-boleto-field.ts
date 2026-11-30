import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { DataDeDesconto1BoletoField as Cnab240DataDeDesconto1BoletoField } from '@cnab/field/cnab240/data-de-desconto-1-boleto-field'

export class DataDeDesconto1BoletoField extends Cnab240DataDeDesconto1BoletoField {
  static readonly bank = CnabBank.BANCODOBRASIL
  static readonly format = CnabFormat.CNAB240
}
