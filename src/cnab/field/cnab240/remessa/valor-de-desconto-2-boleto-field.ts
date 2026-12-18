import { ValorDeDesconto1BoletoField } from '@cnab/field/cnab240/remessa/valor-de-desconto-1-boleto-field'
import { Cnab240LineTypeChecker } from '@cnab/utils/line-type-checker'

export class ValorDeDesconto2BoletoField extends ValorDeDesconto1BoletoField {
  readonly fieldKey: string = 'valor_de_desconto_2'
  readonly range: [number, number] = [27, 41]

  shouldValidate(): boolean {
    return Cnab240LineTypeChecker.isSegmentoR(this.rawLine)
  }
}
