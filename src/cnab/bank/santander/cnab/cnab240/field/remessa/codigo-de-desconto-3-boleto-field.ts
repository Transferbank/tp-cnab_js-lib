import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CodigoDeDesconto3BoletoField as Cnab240CodigoDeDesconto3BoletoField } from '@cnab/field/cnab240/remessa/codigo-de-desconto-3-boleto-field'

export class CodigoDeDesconto3BoletoField extends Cnab240CodigoDeDesconto3BoletoField {
  static readonly bank = CnabBank.SANTANDER
  static readonly format = CnabFormat.CNAB240
}
