import { DataDeDesconto1BoletoField } from '@cnab/field/cnab400/remessa/data-de-desconto-1-boleto-field'

export abstract class DataDeDesconto2BoletoField extends DataDeDesconto1BoletoField {
  readonly fieldKey: string = 'data_de_desconto_2'
  abstract readonly range: [number, number]
  protected abstract readonly recordType: string
}
