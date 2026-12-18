import { ImpliedDecimalBoletoField } from '@cnab/field/implied-decimal-boleto-field'
import { Cnab240LineTypeChecker } from '@cnab/utils/line-type-checker'

export class ValorTituloBoletoField extends ImpliedDecimalBoletoField {
  readonly fieldKey = 'valor_do_titulo'
  readonly range: [number, number] = [82, 96]

  shouldValidate(): boolean {
    return Cnab240LineTypeChecker.isSegmentoT(this.rawLine)
  }
}
