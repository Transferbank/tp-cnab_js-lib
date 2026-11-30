import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { ValorDeDesconto3BoletoField as Cnab400ValorDeDesconto3BoletoField } from '@cnab/field/cnab400/valor-de-desconto-3-boleto-field'

export class ValorDeDesconto3BoletoField extends Cnab400ValorDeDesconto3BoletoField {
  static readonly bank = CnabBank.BRADESCO
  static readonly format = CnabFormat.CNAB400
  readonly range: [number, number] = [347, 359]
  protected readonly recordType: string = '2'
}
