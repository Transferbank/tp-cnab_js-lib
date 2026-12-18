import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { ValorDeDesconto2BoletoField as Cnab240ValorDeDesconto2BoletoField } from '@cnab/field/cnab240/remessa/valor-de-desconto-2-boleto-field'

export class ValorDeDesconto2BoletoField extends Cnab240ValorDeDesconto2BoletoField {
  static readonly bank = CnabBank.SANTANDER
  static readonly format = CnabFormat.CNAB240
}
