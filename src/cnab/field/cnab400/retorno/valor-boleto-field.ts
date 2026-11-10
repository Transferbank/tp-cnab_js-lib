import { ImpliedDecimalBoletoField } from '@cnab/field/implied-decimal-boleto-field'
import { Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'
import { isDigitsOnly } from '@cnab/utils/document-parser'
import { blankIfZeros } from '@cnab/utils/phone-parser'

export abstract class ValorBoletoField extends ImpliedDecimalBoletoField {
  protected readonly recordType: string = '1'

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isDetalhe(this.rawLine, this.recordType)
  }
}
