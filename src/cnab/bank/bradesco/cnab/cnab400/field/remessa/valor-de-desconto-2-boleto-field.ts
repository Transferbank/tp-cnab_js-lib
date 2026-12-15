import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { ValorDeDesconto2BoletoField as Cnab400ValorDeDesconto2BoletoField } from '@cnab/field/cnab400/remessa/valor-de-desconto-2-boleto-field'

export class ValorDeDesconto2BoletoField extends Cnab400ValorDeDesconto2BoletoField {
  static readonly bank = CnabBank.BRADESCO
  static readonly format = CnabFormat.CNAB400
  readonly range: [number, number] = [328, 340]
  protected readonly recordType: string = '2'
}
