import { ImpliedDecimalBoletoField } from '@cnab/field/implied-decimal-boleto-field'
import { Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'

export class ValorDeDesconto1BoletoField extends ImpliedDecimalBoletoField {
  readonly fieldKey: string = 'valor_de_desconto_1'
  readonly range: [number, number] = [180, 192]
  protected readonly recordType: string = '1'

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isDetalhe(this.rawLine, this.recordType)
  }
}
