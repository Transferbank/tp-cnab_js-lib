import { ImpliedDecimalBoletoField } from '@cnab/field/implied-decimal-boleto-field'
import { Cnab240LineTypeChecker } from '@cnab/utils/line-type-checker'

export class ValorDeDesconto1BoletoField extends ImpliedDecimalBoletoField {
  readonly fieldKey: string = 'valor_de_desconto_1'
  readonly range: [number, number] = [151, 165]

  shouldValidate(): boolean {
    return Cnab240LineTypeChecker.isSegmentoP(this.rawLine)
  }
}
