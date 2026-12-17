import { NossoNumeroBoletoField as Cnab400NossoNumeroBoletoField } from '@cnab/field/cnab400/retorno/nosso-numero-boleto-field'
import { formatNumericText } from '@cnab/utils/value-formatter'

const NOSSO_NUMERO_LENGTH = 9

export class NossoNumeroBoletoField extends Cnab400NossoNumeroBoletoField {
  readonly range: [number, number] = [48, 62]

  protected formatValue(value: string | null, length: number): string {
    if (value == null || value === '') {
      return super.formatValue(value, length)
    }
    return formatNumericText(value, NOSSO_NUMERO_LENGTH).padEnd(length, ' ')
  }
}
