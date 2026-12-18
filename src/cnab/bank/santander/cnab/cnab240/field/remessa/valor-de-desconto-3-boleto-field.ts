import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { ValorDeDesconto3BoletoField as Cnab240ValorDeDesconto3BoletoField } from '@cnab/field/cnab240/remessa/valor-de-desconto-3-boleto-field'

export class ValorDeDesconto3BoletoField extends Cnab240ValorDeDesconto3BoletoField {
  static readonly bank = CnabBank.SANTANDER
  static readonly format = CnabFormat.CNAB240
}
