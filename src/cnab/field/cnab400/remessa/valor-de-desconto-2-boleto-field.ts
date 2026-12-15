import { ValorDeDesconto1BoletoField } from '@cnab/field/cnab400/remessa/valor-de-desconto-1-boleto-field'

export abstract class ValorDeDesconto2BoletoField extends ValorDeDesconto1BoletoField {
  readonly fieldKey: string = 'valor_de_desconto_2'
  abstract readonly range: [number, number]
  protected abstract readonly recordType: string
}
