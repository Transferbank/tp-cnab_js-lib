import { ImpliedDecimalBoletoField } from '@cnab/field/implied-decimal-boleto-field'
import { Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'

export class JurosBoletoField extends ImpliedDecimalBoletoField {
  readonly fieldKey = 'juros'
  readonly range: [number, number] = [161, 173]
  protected readonly recordType: string = '1'

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isDetalhe(this.rawLine, this.recordType)
  }
}
