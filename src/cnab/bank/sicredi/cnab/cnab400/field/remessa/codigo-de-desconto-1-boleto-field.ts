import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CodigoDeDesconto1BoletoField as Cnab400CodigoDeDesconto1BoletoField } from '@cnab/field/cnab400/remessa/codigo-de-desconto-1-boleto-field'

export class CodigoDeDesconto1BoletoField extends Cnab400CodigoDeDesconto1BoletoField {
  static readonly bank = CnabBank.SICREDI
  static readonly format = CnabFormat.CNAB400
  readonly range: [number, number] = [18, 18]
}
