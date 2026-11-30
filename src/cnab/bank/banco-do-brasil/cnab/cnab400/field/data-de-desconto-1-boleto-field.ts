import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { DataDeDesconto1BoletoField as Cnab400DataDeDesconto1BoletoField } from '@cnab/field/cnab400/data-de-desconto-1-boleto-field'

const DESCONTO_COMANDOS = ['01', '31', '33', '34']
const VENDOR_MODALIDADE = '08VDR'
const COMANDO_RANGE: [number, number] = [109, 110]
const MODALIDADE_RANGE: [number, number] = [102, 106]

export class DataDeDesconto1BoletoField extends Cnab400DataDeDesconto1BoletoField {
  static readonly bank = CnabBank.BANCODOBRASIL
  static readonly format = CnabFormat.CNAB400
  protected readonly recordType: string = '7'
  protected readonly noDateValues: string[] = ['777777']

  shouldValidate(): boolean {
    const comando = this.extractRange(COMANDO_RANGE)
    const isVendor = comando == '01' && this.extractRange(MODALIDADE_RANGE) == VENDOR_MODALIDADE
    return super.shouldValidate() && DESCONTO_COMANDOS.includes(comando) && !isVendor
  }
}
