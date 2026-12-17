import { NossoNumeroBoletoField as Cnab400NossoNumeroBoletoField } from '@cnab/field/cnab400/retorno/nosso-numero-boleto-field'
import { formatNumericText } from '@cnab/utils/value-formatter'

const DIGITO_P = 'P'

export class NossoNumeroBoletoField extends Cnab400NossoNumeroBoletoField {
  readonly range: [number, number] = [71, 82]

  protected formatValue(value: string | null, length: number): string {
    if (value != null && value.endsWith(DIGITO_P)) {
      return formatNumericText(value.slice(0, -1), length - 1) + DIGITO_P
    }
    return super.formatValue(value, length)
  }
}
