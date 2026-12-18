import { ImpliedDecimalBoletoField } from '@cnab/field/implied-decimal-boleto-field'
import { Cnab240LineTypeChecker } from '@cnab/utils/line-type-checker'

export class ValorPagoBoletoField extends ImpliedDecimalBoletoField {
  readonly fieldKey = 'valor_pago'
  readonly range: [number, number] = [78, 92]

  shouldValidate(): boolean {
    return Cnab240LineTypeChecker.isSegmentoU(this.rawLine)
  }
}
