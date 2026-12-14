# Tipos de espécie

O que quer dizer cada tipo de espécie que [`getEspecieDoTitulo`](codigo.md#tipo-de-espécie) devolve. Os códigos que cada banco usa para eles estão nas [páginas de cada banco](README.md#páginas).

| Tipo de espécie                      | O que é                                                                                                              |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `CHEQUE`                             | ordem de pagamento à vista, dada a um banco                                                                          |
| `DUPLICATA_MERCANTIL`                | título de uma venda de mercadorias a prazo                                                                           |
| `DUPLICATA_MERCANTIL_POR_INDICACAO`  | duplicata mercantil cobrada só com os dados dela, sem a entrega do documento ao banco                                |
| `DUPLICATA_DE_SERVICO`               | título de uma prestação de serviços a prazo                                                                          |
| `DUPLICATA_DE_SERVICO_POR_INDICACAO` | duplicata de serviço cobrada só com os dados dela, sem a entrega do documento ao banco                               |
| `DUPLICATA_RURAL`                    | duplicata de uma venda a prazo de produtos rurais                                                                    |
| `LETRA_DE_CAMBIO`                    | ordem escrita para que alguém pague um valor a um beneficiário                                                       |
| `NOTA_DE_CREDITO_COMERCIAL`          | título de um financiamento para uma atividade comercial                                                              |
| `NOTA_DE_CREDITO_A_EXPORTACAO`       | título de um financiamento para exportação                                                                           |
| `NOTA_DE_CREDITO_INDUSTRIAL`         | título de um financiamento para uma atividade industrial                                                             |
| `NOTA_DE_CREDITO_RURAL`              | título de um financiamento para uma atividade rural                                                                  |
| `NOTA_PROMISSORIA`                   | promessa escrita de pagar um valor numa data                                                                         |
| `NOTA_PROMISSORIA_RURAL`             | nota promissória de uma compra a prazo de produtos rurais                                                            |
| `NOTA_PROMISSORIA_DIRETA`            | espécie do Santander; o manual só traz o nome                                                                        |
| `TRIPLICATA_MERCANTIL`               | cópia de uma duplicata mercantil, emitida quando a original se perde                                                 |
| `TRIPLICATA_DE_SERVICO`              | cópia de uma duplicata de serviço, emitida quando a original se perde                                                |
| `NOTA_DE_SEGURO`                     | cobrança de um seguro                                                                                                |
| `RECIBO`                             | cobrança baseada num recibo                                                                                          |
| `FATURA`                             | cobrança das mercadorias ou serviços listados numa fatura                                                            |
| `NOTA_DE_DEBITO`                     | cobrança de um valor devido fora de uma venda, como um reembolso                                                     |
| `APOLICE_DE_SEGURO`                  | cobrança do prêmio de uma apólice de seguro                                                                          |
| `MENSALIDADE_ESCOLAR`                | mensalidade de uma escola                                                                                            |
| `PARCELA_DE_CONSORCIO`               | parcela de um consórcio                                                                                              |
| `NOTA_FISCAL`                        | cobrança baseada numa nota fiscal                                                                                    |
| `DOCUMENTO_DE_DIVIDA`                | documento em que o pagador reconhece uma dívida                                                                      |
| `CEDULA_DE_PRODUTO_RURAL`            | título em que o produtor rural promete entregar a produção ou pagar o valor dela                                     |
| `WARRANT`                            | título emitido por um armazém geral, que representa a mercadoria guardada nele                                       |
| `DIVIDA_ATIVA_DE_ESTADO`             | dívida com um estado, inscrita para cobrança                                                                         |
| `DIVIDA_ATIVA_DE_MUNICIPIO`          | dívida com um município, inscrita para cobrança                                                                      |
| `DIVIDA_ATIVA_DA_UNIAO`              | dívida com a União, inscrita para cobrança                                                                           |
| `ENCARGOS_CONDOMINIAIS`              | taxa de condomínio                                                                                                   |
| `CARTAO_DE_CREDITO`                  | fatura de cartão de crédito                                                                                          |
| `BOLETO_DE_PROPOSTA`                 | boleto que oferece um produto ou serviço: pagar o boleto é aceitar a proposta                                        |
| `BOLETO_DE_DEPOSITO_E_APORTE`        | boleto para depositar dinheiro numa conta corrente ou de pagamento, em que o pagador é o titular da conta que recebe |
| `CONTRATO`                           | cobrança baseada num contrato                                                                                        |
| `COSSEGUROS`                         | prêmio de um seguro dividido entre mais de uma seguradora                                                            |
| `CONTA_DE_PRESTACAO_DE_SERVICOS`     | conta de um serviço prestado                                                                                         |
| `OUTRO`                              | o código "outros" da tabela do banco                                                                                 |

## Fontes

Os manuais dos bancos trazem só o nome da maioria das espécies. A descrição de `BOLETO_DE_DEPOSITO_E_APORTE` segue o manual do Santander, em `src/cnab/bank/santander/cnab/<formato>/docs`; as outras dão o significado comum do documento.
