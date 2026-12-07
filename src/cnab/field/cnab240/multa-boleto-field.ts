import { ImpliedDecimalBoletoField } from '@cnab/field/implied-decimal-boleto-field'
import { Cnab240LineTypeChecker } from '@cnab/utils/line-type-checker'

export class MultaBoletoField extends ImpliedDecimalBoletoField {
  readonly fieldKey = 'multa'
  readonly range: [number, number] = [75, 89]

  shouldValidate(): boolean {
    return Cnab240LineTypeChecker.isSegmentoR(this.rawLine)
  }
}
