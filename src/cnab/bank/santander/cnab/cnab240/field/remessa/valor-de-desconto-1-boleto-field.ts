import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { ValorDeDesconto1BoletoField as Cnab240ValorDeDesconto1BoletoField } from '@cnab/field/cnab240/remessa/valor-de-desconto-1-boleto-field'

export class ValorDeDesconto1BoletoField extends Cnab240ValorDeDesconto1BoletoField {
  static readonly bank = CnabBank.SANTANDER
  static readonly format = CnabFormat.CNAB240
}
