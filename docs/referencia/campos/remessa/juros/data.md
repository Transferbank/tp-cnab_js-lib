# Data de juros

O dia em que os juros começam a ser cobrados. É um [campo extra](../../../../conceitos.md#campo-lido-por-padrão-e-campo-extra) e é [opcional](../../../../conceitos.md#campo-opcional-e-campo-obrigatório). Os layouts sem o campo estão em [Por banco e formato](README.md#por-banco-e-formato).

## `data_de_juros`

| Tipo   | O que traz                  | Validação           |
| ------ | --------------------------- | ------------------- |
| `Date` | dia em que os juros começam | uma data que existe |

Para ler a data, passe `CNAB_DATA_DE_JUROS_FIELDS` como campos extras:

```ts
import { CNAB_DATA_DE_JUROS_FIELDS } from '@fx55/cnab-lib-ts'

const cnab = cnabFile.read(CNAB_DATA_DE_JUROS_FIELDS)
```

A data chega como `Date`; como ela é lida está em [Datas](../../../../guia/03-lendo-arquivos.md#datas).

Uma data impossível, como 31/02, recusa o arquivo. A exceção são o Itaú CNAB 240 e o Sicredi CNAB 240 e 400: os manuais tratam a data inválida como não informada, e o campo fica de fora de `fields`.

No CNAB 240, nas espécies `31` e `32` do Banco do Brasil, o boleto não cobra juros, e a lib não lê o campo: veja [Espécies 31 e 32 do Banco do Brasil](README.md#espécies-31-e-32-do-banco-do-brasil).

## Data vazia

Quando a data vem vazia, o manual de cada banco diz qual data vale no lugar:

| Banco e formato     | Com a data vazia, o banco usa                                              |
| ------------------- | -------------------------------------------------------------------------- |
| Banco do Brasil 240 | o manual não diz                                                           |
| Bradesco 240        | a [data de vencimento](../titulo/vencimento-e-valor.md#data_de_vencimento) |
| Caixa 240           | o dia seguinte ao vencimento                                               |
| Caixa 400           | o dia seguinte ao vencimento                                               |
| Itaú 240            | a data de vencimento                                                       |
| Itaú 400            | o manual não diz                                                           |
| Santander 240       | o manual pede a data, veja [Tolerância](#tolerância-no-santander-cnab-240) |
| Sicoob 240          | o dia seguinte ao vencimento                                               |
| Sicredi 240         | o dia seguinte ao vencimento                                               |
| Sicredi 400         | o dia seguinte ao vencimento                                               |

Nos layouts sem o campo de data, o banco cobra os juros desde o primeiro dia de atraso.

## Tolerância no Santander CNAB 240

No Santander CNAB 240, a data de juros depende do [código de juros](codigo.md#códigos-de-cada-banco). Os códigos `5` e `6` são os juros com tolerância: o boleto dá alguns dias depois do vencimento sem cobrar juros.

| Código de juros | Tipo de juros   | Data de juros                 | Os juros começam                 |
| --------------- | --------------- | ----------------------------- | -------------------------------- |
| `1`             | `VALOR_POR_DIA` | a data de vencimento          | no vencimento                    |
| `2`             | `TAXA_MENSAL`   | a data de vencimento          | no vencimento                    |
| `4`             | `OUTRO`         | a data de vencimento          | no vencimento                    |
| `5`             | `VALOR_POR_DIA` | uma data depois do vencimento | na data de juros, com tolerância |
| `6`             | `TAXA_MENSAL`   | uma data depois do vencimento | na data de juros, com tolerância |

Entre o vencimento e a data de juros, o boleto não cobra juros. Exemplos com vencimento em 10/03/2026:

| `codigo_de_juros` | `juros` | `data_de_juros` | Pago em 15/03/2026        | Pago em 25/03/2026                    |
| ----------------- | ------- | --------------- | ------------------------- | ------------------------------------- |
| `'1'`             | `1.5`   | 10/03/2026      | R$ 1,50 por dia de atraso | R$ 1,50 por dia de atraso             |
| `'5'`             | `1.5`   | 20/03/2026      | sem juros                 | R$ 1,50 por dia, contados desde 20/03 |
| `'6'`             | `2`     | 20/03/2026      | sem juros                 | 2% ao mês, contados desde 20/03       |

`getTipoDeJuros` devolve o mesmo tipo para `1` e `5`, e para `2` e `6`. Para saber se há tolerância, confira o código ou a data de juros.

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
