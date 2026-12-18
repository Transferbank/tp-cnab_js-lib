import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CodigoDeDesconto1BoletoField as Cnab240CodigoDeDesconto1BoletoField } from '@cnab/field/cnab240/remessa/codigo-de-desconto-1-boleto-field'

export class CodigoDeDesconto1BoletoField extends Cnab240CodigoDeDesconto1BoletoField {
  static readonly bank = CnabBank.SANTANDER
  static readonly format = CnabFormat.CNAB240
}
