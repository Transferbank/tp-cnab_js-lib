import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { ValorDeDesconto2BoletoField as Cnab400ValorDeDesconto2BoletoField } from '@cnab/field/cnab400/valor-de-desconto-2-boleto-field'
import { blankIfZeros } from '@cnab/utils/phone-parser'

const DATA_DE_DESCONTO_2_RANGE: [number, number] = [71, 76]

export class ValorDeDesconto2BoletoField extends Cnab400ValorDeDesconto2BoletoField {
  static readonly bank = CnabBank.SANTANDER
  static readonly format = CnabFormat.CNAB400
  readonly range: [number, number] = [206, 218]
  protected readonly recordType: string = '1'

  protected extractRawValue(): string {
    const dataDeDesconto2 = blankIfZeros(this.extractRange(DATA_DE_DESCONTO_2_RANGE))
    if (dataDeDesconto2 == '') {
      return ''
    }
    return super.extractRawValue()
  }
}
