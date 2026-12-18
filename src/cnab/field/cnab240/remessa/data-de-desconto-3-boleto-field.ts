import { DataDeDesconto2BoletoField } from '@cnab/field/cnab240/remessa/data-de-desconto-2-boleto-field'

export class DataDeDesconto3BoletoField extends DataDeDesconto2BoletoField {
  readonly fieldKey: string = 'data_de_desconto_3'
  readonly range: [number, number] = [43, 50]
}
