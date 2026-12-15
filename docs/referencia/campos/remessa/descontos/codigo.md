# Código de desconto

O código diz como ler o [valor do desconto](valor.md): em reais ou como percentual, até a data limite ou por dia de antecipação. É [opcional](../../../../conceitos.md#campo-opcional-e-campo-obrigatório). Os layouts sem o campo estão em [Por banco e formato](README.md#por-banco-e-formato).

| Chave                  | Tipo     | Leitura | Validação                    |
| ---------------------- | -------- | ------- | ---------------------------- |
| `codigo_de_desconto_1` | `string` | padrão  | um código da tabela do banco |
| `codigo_de_desconto_2` | `string` | extra   | um código da tabela do banco |
| `codigo_de_desconto_3` | `string` | extra   | um código da tabela do banco |

O código chega como [texto](../../../../guia/03-lendo-arquivos.md#texto). Cada banco tem a própria tabela; um código fora dela recusa o arquivo. O código `0` é tratado como vazio, porque os manuais o definem como sem desconto.

Nas espécies `31` e `32` do Banco do Brasil, o boleto não concede desconto, e a lib não lê os campos: veja [Espécies 31 e 32 do Banco do Brasil](README.md#espécies-31-e-32-do-banco-do-brasil).

## Tipo de desconto

O mesmo código tem significados diferentes em cada banco, e a lib chama o significado de **tipo** (veja [Código e significado](../../../../conceitos.md#código-e-significado)). Para não depender dos códigos de cada banco, traduza o código com `getTipoDeDesconto` (veja [Valores que dependem de um código](../../../../guia/03-lendo-arquivos.md#valores-que-dependem-de-um-código)):

```ts
import { getTipoDeDesconto } from '@fx55/cnab-lib-ts'

for (const boleto of cnabFile.read().boletos) {
  const codigo =
    (boleto.fields.codigo_de_desconto_1 as string | undefined) ?? null
  getTipoDeDesconto(cnabFile.bank, cnabFile.format, codigo) // ex: CnabTipoDeDesconto.PERCENTUAL
}
```

| Tipo de desconto                         | Significado do valor do desconto                                                                                 |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `VALOR_FIXO`                             | valor em reais, para pagamento até a data                                                                        |
| `PERCENTUAL`                             | percentual sobre o [valor do título](../titulo/vencimento-e-valor.md#valor_do_titulo), para pagamento até a data |
| `VALOR_POR_ANTECIPACAO_DIA_CORRIDO`      | valor em reais por dia corrido de antecipação                                                                    |
| `VALOR_POR_ANTECIPACAO_DIA_UTIL`         | valor em reais por dia útil de antecipação                                                                       |
| `VALOR_POR_ANTECIPACAO`                  | valor em reais por dia de antecipação, quando o manual não diz se o dia é corrido ou útil                        |
| `PERCENTUAL_POR_ANTECIPACAO_DIA_CORRIDO` | percentual por dia corrido de antecipação                                                                        |
| `PERCENTUAL_POR_ANTECIPACAO_DIA_UTIL`    | percentual por dia útil de antecipação                                                                           |
| `OUTRO`                                  | código sem um desses tipos como equivalente                                                                      |

Nos tipos por antecipação, o valor é o desconto por dia: quanto antes da data limite o boleto é pago, maior o desconto. A diferença entre dia corrido e dia útil está em [Dias corridos e dias úteis](../../../../conceitos.md#dias-corridos-e-dias-úteis).

Exemplos num boleto de R$ 200,00 com data limite em 10/03/2026, pago em 05/03/2026:

| Banco e formato | Código          | Valor | Tipo de desconto                    | O boleto concede         |
| --------------- | --------------- | ----- | ----------------------------------- | ------------------------ |
| Bradesco 240    | `'1'`           | `10`  | `VALOR_FIXO`                        | R$ 10,00                 |
| Bradesco 240    | `'2'`           | `5`   | `PERCENTUAL`                        | 5%, R$ 10,00             |
| Bradesco 240    | `'3'`           | `0.5` | `VALOR_POR_ANTECIPACAO_DIA_CORRIDO` | R$ 0,50 por dia, R$ 2,50 |
| Itaú 240        | não tem o campo | `10`  | `VALOR_FIXO`                        | R$ 10,00                 |

O que `getTipoDeDesconto` devolve:

- **Código da tabela:** o tipo do código.
- **Código vazio, num layout com o campo:** `null`.
- **Layout sem o campo (📌):** `VALOR_FIXO`, mesmo que o boleto não tenha desconto. Confira o [valor](valor.md) para saber se há desconto.

## Códigos de cada banco

A tabela traz só os layouts com campo de código. O Banco do Brasil 400 e o Itaú 400 não têm o campo, mas indicam o desconto por dia de outro jeito (veja [Desconto por dia no Banco do Brasil 400 e no Itaú 400](#desconto-por-dia-no-banco-do-brasil-400-e-no-itaú-400)).

| Tipo                                     | Banco do Brasil 240 | Bradesco 240 e Sicoob 240 | Caixa 240 e 400 | Santander 240 | Sicredi 240 | Sicredi 400 |
| ---------------------------------------- | :-----------------: | :-----------------------: | :-------------: | :-----------: | :---------: | :---------: |
| `VALOR_FIXO`                             |         `1`         |            `1`            |       `1`       |      `1`      |     `1`     |     `A`     |
| `PERCENTUAL`                             |         `2`         |            `2`            |       `2`       |      `2`      |     `2`     |     `B`     |
| `VALOR_POR_ANTECIPACAO_DIA_CORRIDO`      |                     |            `3`            |       `3`       |      `3`      |     `3`     |             |
| `VALOR_POR_ANTECIPACAO_DIA_UTIL`         |                     |            `4`            |       `4`       |      `4`      |             |             |
| `VALOR_POR_ANTECIPACAO`                  |         `3`         |                           |                 |               |             |             |
| `PERCENTUAL_POR_ANTECIPACAO_DIA_CORRIDO` |                     |            `5`            |       `5`       |               |             |             |
| `PERCENTUAL_POR_ANTECIPACAO_DIA_UTIL`    |                     |            `6`            |       `6`       |               |             |             |
| `OUTRO`                                  |                     |            `7`            |                 |               |     `7`     |             |

- **Bradesco 240, Sicoob 240 e Sicredi 240:** o código `7` pede ao banco o cancelamento do desconto. Ele é aceito, e `getTipoDeDesconto` devolve `OUTRO`.
- **Banco do Brasil 240:** o manual não diz se o código `3` conta dia corrido ou útil. Os descontos 2 e 3 precisam repetir o código do primeiro desconto: um código diferente, ou um código nos descontos 2 e 3 sem código no primeiro, recusa o arquivo.
- **Sicredi 400:** o código do primeiro desconto costuma vir preenchido mesmo sem desconto. Sem valor, o boleto não tem desconto.

## `codigo_de_desconto_1`

O código do primeiro desconto. É lido por padrão.

### Desconto por dia no Banco do Brasil 400 e no Itaú 400

Em muitos layouts, um campo de código diz se o desconto é até a data ou por dia. O Banco do Brasil 400 e o Itaú 400 não têm esse campo, mas aceitam os dois descontos:

- **Desconto até a data (`VALOR_FIXO`):** é o padrão dos dois layouts. Quem paga até a data limite ganha o valor do desconto.
- **Desconto por dia de antecipação (`VALOR_POR_ANTECIPACAO`):** é a exceção. O valor é o desconto de cada dia, e quem paga mais cedo ganha mais.

Quando o desconto é por dia, o arquivo avisa em outro campo, e cada banco usa um:

- **Banco do Brasil 400:** o arquivo traz `777777` no campo da data do primeiro desconto. Como `777777` não é uma data, o boleto fica sem `data_de_desconto_1`.
- **Itaú 400:** o arquivo traz `30` ("importância de desconto por dia") numa das duas instruções de cobrança do boleto. O campo da data continua com a data, em `data_de_desconto_1`.

A lib lê esse aviso e o entrega em `codigo_de_desconto_1`. Por isso, nesses dois layouts, a presença do campo em `fields` diz o tipo do desconto:

- **Boleto sem `codigo_de_desconto_1`:** o tipo é `VALOR_FIXO`.
- **Boleto com `codigo_de_desconto_1`:** o tipo é `VALOR_POR_ANTECIPACAO`.

`getTipoDeDesconto` segue essa regra: use-o como no exemplo de [Tipo de desconto](#tipo-de-desconto), que passa `null` quando o boleto não tem o campo. Com um `valor_de_desconto_1` de `0.5` e um pagamento 5 dias adiantado:

| `codigo_de_desconto_1`                        | `getTipoDeDesconto` devolve | Desconto                 |
| --------------------------------------------- | --------------------------- | ------------------------ |
| não aparece                                   | `VALOR_FIXO`                | R$ 0,50                  |
| `'777777'` (Banco do Brasil) ou `'30'` (Itaú) | `VALOR_POR_ANTECIPACAO`     | R$ 0,50 por dia, R$ 2,50 |

`VALOR_FIXO` também vem quando o boleto não tem desconto. Por isso, confira antes se `valor_de_desconto_1` aparece em `fields`.

## `codigo_de_desconto_2`

O código do segundo desconto. É lido com `CNAB_DESCONTOS_2_E_3_FIELDS`.

Nos layouts sem campo de código, os descontos 2 e 3 seguem a regra do primeiro: `getTipoDeDesconto` com o código vazio devolve `VALOR_FIXO`. No Sicredi 400, os descontos 2 e 3 não têm código e o layout não tem tipo padrão: `getTipoDeDesconto` devolve `null`, e quem usa a lib decide se aplica o tipo do primeiro desconto.

## `codigo_de_desconto_3`

O código do terceiro desconto. Segue as mesmas regras do [código do segundo desconto](#codigo_de_desconto_2).

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
