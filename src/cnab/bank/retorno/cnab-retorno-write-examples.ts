export type CnabWriteExample = string | number | Date

export const CNAB_RETORNO_WRITE_EXAMPLES: Record<string, CnabWriteExample> = {
  codigo_de_ocorrencia: '06',
  data_de_ocorrencia: new Date(2026, 5, 3),
  valor_pago: 102.5,
  juros_multa: 2.5,
  juros_pagos: 2,
  multa_paga: 0.5,
  seu_numero: 'NF1001',
  uso_da_empresa: 'PEDIDO-1001',
  nosso_numero: '12345'
}
