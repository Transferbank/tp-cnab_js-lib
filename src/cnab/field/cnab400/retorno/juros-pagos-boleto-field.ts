import { ValorBoletoField } from '@cnab/field/cnab400/retorno/valor-boleto-field'

export class JurosPagosBoletoField extends ValorBoletoField {
  readonly fieldKey = 'juros_pagos'
  readonly range: [number, number] = [267, 279]
}
