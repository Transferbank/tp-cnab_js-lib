# Campos do retorno

O [arquivo de retorno](../../../conceitos.md#remessa-e-retorno) diz o que aconteceu com cada boleto depois que o banco recebeu a remessa.

> **Em desenvolvimento:** por enquanto, a lib lê o `codigo_de_ocorrencia` em todos os bancos e o `valor_pago` em todos, menos no Itaú 240. Os outros campos desta página ainda não aparecem em `fields`.

Os campos estão agrupados pelo que respondem:

- **[Ocorrência](ocorrencia/README.md):** o que aconteceu com o boleto e quando;
- **Pagamento:** quanto foi recebido e quando o dinheiro entra na conta;
- **Identificação:** de qual boleto da remessa o retorno fala.

## Todos os campos

| Campo                                          | Tipo     | Grupo         | O que traz                                                                                                  |
| ---------------------------------------------- | -------- | ------------- | ----------------------------------------------------------------------------------------------------------- |
| [`codigo_de_ocorrencia`](ocorrencia/codigo.md) | `string` | ocorrência    | o que aconteceu, como registro aceito ou recusado, pagamento ou baixa                                       |
| `data_de_credito`                              | `Date`   | pagamento     | quando o dinheiro entra na conta da empresa                                                                 |
| `data_de_ocorrencia`                           | `Date`   | ocorrência    | quando aconteceu                                                                                            |
| `juros_multa`                                  | `number` | pagamento     | os juros e a multa recebidos, num valor só                                                                  |
| `nosso_numero`                                 | `string` | identificação | o [nosso número](../../../conceitos.md#nosso-número-seu-número-e-uso-da-empresa) do boleto, como na remessa |
| `seu_numero`                                   | `string` | identificação | o [seu número](../../../conceitos.md#nosso-número-seu-número-e-uso-da-empresa), como na remessa             |
| `uso_da_empresa`                               | `string` | identificação | o [uso da empresa](../../../conceitos.md#nosso-número-seu-número-e-uso-da-empresa), como na remessa         |
| `valor_do_titulo`                              | `number` | pagamento     | o valor do boleto                                                                                           |
| [`valor_pago`](pagamento/valor-pago.md)        | `number` | pagamento     | o valor recebido                                                                                            |

Só `codigo_de_ocorrencia` é [obrigatório](../../../conceitos.md#campo-opcional-e-campo-obrigatório). Os outros dependem do que aconteceu: um boleto que só foi registrado, por exemplo, não tem valor pago.

Em quais bancos e formatos cada campo existe entra aqui quando a leitura de cada um ficar pronta.
