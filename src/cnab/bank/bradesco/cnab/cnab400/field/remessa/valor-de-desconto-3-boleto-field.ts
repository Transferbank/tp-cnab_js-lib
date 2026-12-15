import { ValorDeDesconto2BoletoField } from '@cnab/bank/bradesco/cnab/cnab400/field/remessa/valor-de-desconto-2-boleto-field'

export class ValorDeDesconto3BoletoField extends ValorDeDesconto2BoletoField {
  readonly fieldKey: string = 'valor_de_desconto_3'
  readonly range: [number, number] = [347, 359]
}
