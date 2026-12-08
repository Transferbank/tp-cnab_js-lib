import { ValorDeDesconto2BoletoField } from '@cnab/bank/banco-do-brasil/cnab/cnab400/field/valor-de-desconto-2-boleto-field'

export class ValorDeDesconto3BoletoField extends ValorDeDesconto2BoletoField {
  readonly fieldKey: string = 'valor_de_desconto_3'
  readonly range: [number, number] = [33, 49]
}
