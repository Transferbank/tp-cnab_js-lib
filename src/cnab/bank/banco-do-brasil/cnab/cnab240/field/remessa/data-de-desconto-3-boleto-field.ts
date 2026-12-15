import { DataDeDesconto2BoletoField } from '@cnab/bank/banco-do-brasil/cnab/cnab240/field/remessa/data-de-desconto-2-boleto-field'

export class DataDeDesconto3BoletoField extends DataDeDesconto2BoletoField {
  readonly fieldKey: string = 'data_de_desconto_3'
  readonly range: [number, number] = [43, 50]
}
