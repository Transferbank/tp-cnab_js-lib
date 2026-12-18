import { ImpliedDecimalBoletoField } from '@cnab/field/implied-decimal-boleto-field'
import { Cnab240LineTypeChecker } from '@cnab/utils/line-type-checker'

export class JurosBoletoField extends ImpliedDecimalBoletoField {
  readonly fieldKey = 'juros'
  readonly range: [number, number] = [127, 141]

  shouldValidate(): boolean {
    return Cnab240LineTypeChecker.isSegmentoP(this.rawLine)
  }
}
