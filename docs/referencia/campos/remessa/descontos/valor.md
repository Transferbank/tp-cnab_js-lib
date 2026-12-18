# Valor de desconto

O valor do desconto. É [opcional](../../../../conceitos.md#campo-opcional-e-campo-obrigatório). Os layouts sem o campo estão em [Por banco e formato](README.md#por-banco-e-formato).

| Campo                 | Tipo     | Leitura | Validação  |
| --------------------- | -------- | ------- | ---------- |
| `valor_de_desconto_1` | `number` | padrão  | só números |
| `valor_de_desconto_2` | `number` | extra   | só números |
| `valor_de_desconto_3` | `number` | extra   | só números |

Se o valor é em reais ou percentual, até a data ou por dia de antecipação, quem diz é o [código de desconto](codigo.md). O valor chega como [número com casas decimais](../../../../guia/03-lendo-arquivos.md#números-com-casas-decimais).

Nas espécies `31` e `32` do Banco do Brasil, o boleto não concede desconto, e a lib não lê os campos: veja [Espécies 31 e 32 do Banco do Brasil](README.md#espécies-31-e-32-do-banco-do-brasil).

## `valor_de_desconto_1`

O valor do primeiro desconto. É lido por padrão.

## `valor_de_desconto_2`

O valor do segundo desconto. É lido com `CNAB_DESCONTOS_2_E_3_FIELDS`.

No Santander CNAB 400, o manual chama o campo de "Valor do abatimento ou Valor do segundo desconto", sem dizer como distinguir um do outro. A lib lê o valor como `valor_de_desconto_2` só quando a [data do desconto 2](data.md#data_de_desconto_2) está preenchida; sem a data, entende que é [abatimento](../../../../conceitos.md#abatimento) e não o lê. Essa é uma interpretação da lib, não uma regra do manual.

## `valor_de_desconto_3`

O valor do terceiro desconto. É lido com `CNAB_DESCONTOS_2_E_3_FIELDS`.

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
