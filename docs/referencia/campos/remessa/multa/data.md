# Data de multa

O dia a partir do qual a multa é cobrada. É um [campo extra](../../../../conceitos.md#campo-lido-por-padrão-e-campo-extra) e é [opcional](../../../../conceitos.md#campo-opcional-e-campo-obrigatório). Os layouts sem o campo estão em [Por banco e formato](README.md#por-banco-e-formato).

## `data_de_multa`

| Tipo   | O que traz                             | Validação           |
| ------ | -------------------------------------- | ------------------- |
| `Date` | dia a partir do qual a multa é cobrada | uma data que existe |

Para ler a data, passe `CNAB_DATA_DE_MULTA_FIELDS` como campos extras:

```ts
import { CNAB_DATA_DE_MULTA_FIELDS } from '@fx55/cnab-lib-ts'

const cnab = cnabFile.read(CNAB_DATA_DE_MULTA_FIELDS)
```

A data chega como `Date`; como ela é lida está em [Datas](../../../../guia/03-lendo-arquivos.md#datas).

Uma data impossível, como 31/02, recusa o arquivo. A exceção são o Santander CNAB 240 e o Sicredi CNAB 240 e 400: os manuais tratam a data inválida como não informada, e o campo fica de fora de `fields`.

Nas espécies `31` e `32` do Banco do Brasil, o boleto não cobra multa, e a lib não lê o campo: veja [Espécies 31 e 32 do Banco do Brasil](README.md#espécies-31-e-32-do-banco-do-brasil).

## Data vazia

Quando a data vem vazia, o manual de cada banco diz qual data vale no lugar:

| Banco e formato     | Com a data vazia, o banco usa                                                                       |
| ------------------- | --------------------------------------------------------------------------------------------------- |
| Banco do Brasil 240 | o manual não diz                                                                                    |
| Banco do Brasil 400 | o manual pede a data com os [códigos](codigo.md#códigos-de-cada-banco) `1` e `2`, e zeros com o `9` |
| Bradesco 240        | a [data de vencimento](../titulo/vencimento-e-valor.md#data_de_vencimento)                          |
| Caixa 240           | a data de vencimento                                                                                |
| Caixa 400           | a data de vencimento                                                                                |
| Itaú 240            | o manual não diz                                                                                    |
| Itaú 400            | o manual não diz                                                                                    |
| Santander 240       | a data de vencimento                                                                                |
| Santander 400       | a data de vencimento                                                                                |
| Sicoob 240          | o dia seguinte ao vencimento                                                                        |
| Sicredi 240         | o dia seguinte ao vencimento                                                                        |
| Sicredi 400         | o dia seguinte ao vencimento                                                                        |

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
