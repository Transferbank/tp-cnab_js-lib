# Data de desconto

A data limite do desconto: quem paga até essa data tem direito a ele. É [opcional](../../../../conceitos.md#campo-opcional-e-campo-obrigatório). Os layouts sem o campo estão em [Por banco e formato](README.md#por-banco-e-formato).

| Chave                | Tipo   | Leitura | Validação           |
| -------------------- | ------ | ------- | ------------------- |
| `data_de_desconto_1` | `Date` | padrão  | uma data que existe |
| `data_de_desconto_2` | `Date` | extra   | uma data que existe |
| `data_de_desconto_3` | `Date` | extra   | uma data que existe |

A data chega como `Date`; como ela é lida está em [Datas](../../../../guia/03-lendo-arquivos.md#datas). Uma data impossível, como 31/02, recusa o arquivo.

Nas espécies `31` e `32` do Banco do Brasil, o boleto não concede desconto, e a lib não lê os campos: veja [Espécies 31 e 32 do Banco do Brasil](README.md#espécies-31-e-32-do-banco-do-brasil).

## Data vazia

Um boleto sem desconto costuma vir com a data vazia. Quando o boleto tem desconto e a data vem vazia, o manual de cada banco diz o que vale:

| Com a data vazia                                                                       | Bancos e formatos                                                                                                |
| -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| o banco usa a [data de vencimento](../titulo/vencimento-e-valor.md#data_de_vencimento) | Caixa 240 e 400; Sicredi 240 e 400, só no desconto 1                                                             |
| o manual pede a data, e não diz o que vale sem ela                                     | Banco do Brasil 240 e 400, Bradesco 240, Santander 240, Sicoob 240 e 400; Sicredi 240 e 400, nos descontos 2 e 3 |
| o manual não diz nada                                                                  | Bradesco 400, Itaú 240 e 400, Santander 400                                                                      |

A lib não exige a data nem a preenche: com a data vazia, o campo não aparece em `fields`, e quem usa a lib decide que data vale.

## `data_de_desconto_1`

A data limite do primeiro desconto. É lida por padrão.

No Banco do Brasil CNAB 400, o campo da data pode trazer `777777`, que não é uma data: quer dizer que o desconto é por dia de antecipação. Veja [Desconto por dia no Banco do Brasil 400 e no Itaú 400](codigo.md#desconto-por-dia-no-banco-do-brasil-400-e-no-itaú-400).

## `data_de_desconto_2`

A data limite do segundo desconto. É lida com `CNAB_DESCONTOS_2_E_3_FIELDS`.

No Santander CNAB 400, a data do desconto 2 também decide o que o valor dele quer dizer (veja [`valor_de_desconto_2`](valor.md#valor_de_desconto_2)).

## `data_de_desconto_3`

A data limite do terceiro desconto. É lida com `CNAB_DESCONTOS_2_E_3_FIELDS`.

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
