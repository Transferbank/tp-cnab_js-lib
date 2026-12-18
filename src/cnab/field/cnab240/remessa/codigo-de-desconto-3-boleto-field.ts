import { CodigoDeDesconto2BoletoField } from '@cnab/field/cnab240/remessa/codigo-de-desconto-2-boleto-field'

export class CodigoDeDesconto3BoletoField extends CodigoDeDesconto2BoletoField {
  readonly fieldKey: string = 'codigo_de_desconto_3'
  readonly range: [number, number] = [42, 42]
}
