import { IdentificacaoBoletoField } from '@cnab/field/cnab400/retorno/identificacao-boleto-field'
import { formatNumericText } from '@cnab/utils/value-formatter'

export class NossoNumeroBoletoField extends IdentificacaoBoletoField {
  readonly fieldKey = 'nosso_numero'
  readonly range: [number, number] = [63, 70]

  protected formatValue(value: string | null, length: number): string {
    return value == null || value === '' ? ' '.repeat(length) : formatNumericText(value, length)
  }
}
