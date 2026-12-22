# Campos do retorno

O [arquivo de retorno](../../../conceitos.md#remessa-e-retorno) diz o que aconteceu com cada boleto depois que o banco recebeu a remessa.

> **Em desenvolvimento:** os campos marcados com "em breve" na tabela ainda não aparecem em `fields`.

Os campos estão agrupados pelo que respondem:

- **[Ocorrência](ocorrencia/README.md):** o que aconteceu com o boleto e quando;
- **Pagamento:** quanto foi recebido e quando o dinheiro entra na conta;
- **[Identificação](identificacao.md):** de qual boleto da remessa o retorno fala.

## Todos os campos

**Layouts** diz em quantos dos 14 [layouts](../../../conceitos.md#formato-e-layout) a lib lê o campo. Quais são está na página de cada campo.

| Campo                                                  | Tipo     | Grupo         | Layouts  | O que traz                                                                                                  |
| ------------------------------------------------------ | -------- | ------------- | -------- | ----------------------------------------------------------------------------------------------------------- |
| [`codigo_de_ocorrencia`](ocorrencia/codigo.md)         | `string` | ocorrência    | 14 de 14 | o que aconteceu, como registro aceito ou recusado, pagamento ou baixa                                       |
| `data_de_credito`                                      | `Date`   | pagamento     | em breve | quando o dinheiro entra na conta da empresa                                                                 |
| [`data_de_ocorrencia`](ocorrencia/data.md)             | `Date`   | ocorrência    | 14 de 14 | quando aconteceu                                                                                            |
| [`juros_multa`](pagamento/juros-multa.md)              | `number` | pagamento     | 11 de 14 | os juros e a multa recebidos, num valor só                                                                  |
| [`juros_pagos`](pagamento/juros-pagos-e-multa-paga.md) | `number` | pagamento     | 2 de 14  | os juros recebidos, separados da multa                                                                      |
| [`multa_paga`](pagamento/juros-pagos-e-multa-paga.md)  | `number` | pagamento     | 2 de 14  | a multa recebida, separada dos juros                                                                        |
| `nosso_numero`                                         | `string` | identificação | em breve | o [nosso número](../../../conceitos.md#nosso-número-seu-número-e-uso-da-empresa) do boleto, como na remessa |
| [`seu_numero`](identificacao.md)                       | `string` | identificação | 14 de 14 | o [seu número](../../../conceitos.md#nosso-número-seu-número-e-uso-da-empresa), como na remessa             |
| `uso_da_empresa`                                       | `string` | identificação | em breve | o [uso da empresa](../../../conceitos.md#nosso-número-seu-número-e-uso-da-empresa), como na remessa         |
| `valor_do_titulo`                                      | `number` | pagamento     | em breve | o valor do boleto                                                                                           |
| [`valor_pago`](pagamento/valor-pago.md)                | `number` | pagamento     | 13 de 14 | o valor recebido                                                                                            |

Só `codigo_de_ocorrencia` é [obrigatório](../../../conceitos.md#campo-opcional-e-campo-obrigatório). Os outros dependem do que aconteceu: um boleto que só foi registrado, por exemplo, não tem valor pago.
