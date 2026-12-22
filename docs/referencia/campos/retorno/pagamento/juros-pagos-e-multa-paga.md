# Juros pagos e multa paga

Os juros e a multa que o banco recebeu pelo boleto, um em cada campo. Só a Caixa 400 e o Sicredi 400 mandam os dois separados. Nos outros, veja [`juros_multa`](juros-multa.md).

Os dois campos são [opcionais](../../../../conceitos.md#campo-opcional-e-campo-obrigatório): cada um só vem quando o banco recebeu aquele encargo.

## `juros_pagos` e `multa_paga`

| Campo         | Tipo     | O que traz               | Validação  |
| ------------- | -------- | ------------------------ | ---------- |
| `juros_pagos` | `number` | os juros pagos, em reais | só números |
| `multa_paga`  | `number` | a multa paga, em reais   | só números |

Os valores chegam como [número com casas decimais](../../../../guia/03-lendo-arquivos.md#números-com-casas-decimais). Zerados no arquivo, eles não aparecem em `fields`.

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
