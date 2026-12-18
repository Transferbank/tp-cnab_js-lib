import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CodigoDeDesconto2BoletoField as Cnab240CodigoDeDesconto2BoletoField } from '@cnab/field/cnab240/remessa/codigo-de-desconto-2-boleto-field'

export class CodigoDeDesconto2BoletoField extends Cnab240CodigoDeDesconto2BoletoField {
  static readonly bank = CnabBank.SANTANDER
  static readonly format = CnabFormat.CNAB240
}
