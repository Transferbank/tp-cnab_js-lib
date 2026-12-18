import { DataDeDesconto1BoletoField } from '@cnab/field/cnab240/remessa/data-de-desconto-1-boleto-field'
import { Cnab240LineTypeChecker } from '@cnab/utils/line-type-checker'

export class DataDeDesconto2BoletoField extends DataDeDesconto1BoletoField {
  readonly fieldKey: string = 'data_de_desconto_2'
  readonly range: [number, number] = [19, 26]

  shouldValidate(): boolean {
    return Cnab240LineTypeChecker.isSegmentoR(this.rawLine)
  }
}
