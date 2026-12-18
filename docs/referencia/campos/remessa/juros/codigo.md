# Código de juros

O código diz como ler o [valor dos juros](valor.md): em reais ou como percentual, por dia ou por mês. É [lido por padrão](../../../../conceitos.md#campo-lido-por-padrão-e-campo-extra) e é [opcional](../../../../conceitos.md#campo-opcional-e-campo-obrigatório). Os layouts sem o campo estão em [Por banco e formato](README.md#por-banco-e-formato).

## `codigo_de_juros`

| Tipo     | O que traz                 | Validação                    |
| -------- | -------------------------- | ---------------------------- |
| `string` | como o valor deve ser lido | um código da tabela do banco |

O código chega como [texto](../../../../guia/03-lendo-arquivos.md#texto). Cada banco tem a própria tabela; um código fora dela recusa o arquivo.

O código `0` é tratado como vazio. A exceção é o Sicoob CNAB 240, cujo manual define `0` como isento: lá o campo traz `'0'`, e `getTipoDeJuros` devolve `ISENTO`.

No CNAB 240, nas espécies `31` e `32` do Banco do Brasil, o boleto não cobra juros, e a lib não lê o campo: veja [Espécies 31 e 32 do Banco do Brasil](README.md#espécies-31-e-32-do-banco-do-brasil).

## Tipo de juros

O mesmo código tem significados diferentes em cada banco, e a lib chama o significado de **tipo** (veja [Código e significado](../../../../conceitos.md#código-e-significado)). Para não depender dos códigos de cada banco, traduza o código com `getTipoDeJuros` (veja [Valores que dependem de um código](../../../../guia/03-lendo-arquivos.md#valores-que-dependem-de-um-código)):

```ts
import { getTipoDeJuros } from '@fx55/cnab-lib-ts'

for (const boleto of cnabFile.read().boletos) {
  const codigo = (boleto.fields.codigo_de_juros as string | undefined) ?? null
  getTipoDeJuros(cnabFile.bank, cnabFile.format, codigo) // ex: CnabTipoDeJuros.VALOR_POR_DIA
}
```

| Tipo de juros            | Significado do valor dos juros                       |
| ------------------------ | ---------------------------------------------------- |
| `VALOR_POR_DIA`          | valor em reais cobrado por dia de atraso             |
| `VALOR_POR_DIA_UTIL`     | valor em reais cobrado por dia útil de atraso        |
| `TAXA_MENSAL`            | percentual cobrado ao mês                            |
| `TAXA_MENSAL_DIAS_UTEIS` | percentual cobrado ao mês, contando só os dias úteis |
| `TAXA_DIARIA`            | percentual cobrado ao dia                            |
| `ISENTO`                 | o boleto não cobra juros                             |
| `OUTRO`                  | código sem um desses tipos como equivalente          |

Na Caixa, `VALOR_POR_DIA` e `TAXA_MENSAL` contam dias corridos. Os manuais dos outros bancos não dizem se os dias são corridos ou úteis. A diferença entre os dois está em [Dias corridos e dias úteis](../../../../conceitos.md#dias-corridos-e-dias-úteis).

Exemplos de código e valor lidos juntos:

| Banco e formato | `codigo_de_juros` | `juros` | Tipo de juros   | O boleto cobra            |
| --------------- | ----------------- | ------- | --------------- | ------------------------- |
| Bradesco 240    | `'1'`             | `1.5`   | `VALOR_POR_DIA` | R$ 1,50 por dia de atraso |
| Bradesco 240    | `'2'`             | `2`     | `TAXA_MENSAL`   | 2% ao mês                 |
| Bradesco 240    | `'3'`             | não vem | `ISENTO`        | nada de juros             |
| Itaú 400        | não tem o campo   | `0.5`   | `VALOR_POR_DIA` | R$ 0,50 por dia de atraso |

A lib não confere se o código combina com o valor. O arquivo é aceito nos dois casos abaixo, e quem lê decide como tratá-los:

- código de isento com valor preenchido, como `'3'` e `1.5` no Bradesco 240;
- código de cobrança sem valor, como `'1'` sem `juros` no Bradesco 240.

O que `getTipoDeJuros` devolve:

- **Código da tabela:** o tipo do código.
- **Código vazio, num layout com o campo:** `null`. O arquivo não informou o tipo, e quem decide é o banco. A Caixa CNAB 400, por exemplo, cobra juros por dia quando há valor de juros, e não cobra quando não há.
- **Layout sem o campo:** o tipo fixo do layout, mesmo que o boleto não tenha juros. Confira o [valor](valor.md) para saber se há juros.

## Códigos de cada banco

| Banco e formato     | `VALOR_POR_DIA` | `VALOR_POR_DIA_UTIL` | `TAXA_MENSAL` | `TAXA_MENSAL_DIAS_UTEIS` | `TAXA_DIARIA` | `ISENTO` | `OUTRO` |
| ------------------- | :-------------: | :------------------: | :-----------: | :----------------------: | :-----------: | :------: | :-----: |
| Banco do Brasil 240 |       `1`       |                      |      `2`      |                          |               |   `3`    |         |
| Bradesco 240        |       `1`       |                      |      `2`      |                          |               |   `3`    |         |
| Caixa 240           |       `1`       |                      |      `2`      |                          |               |   `3`    |         |
| Caixa 400           |       `1`       |         `6`          |      `3`      |           `8`            |               |   `5`    |         |
| Santander 240       |    `1` e `5`    |                      |   `2` e `6`   |                          |               |   `3`    |   `4`   |
| Sicoob 240          |       `1`       |                      |      `2`      |                          |               |   `0`    |         |
| Sicredi 240         |       `1`       |                      |      `2`      |                          |               |   `3`    |         |
| Sicredi 400         |       `A`       |                      |      `C`      |                          |      `B`      |          |         |

No Santander CNAB 240:

- `5` e `6` são os juros com tolerância: eles só começam na [data de juros](data.md#tolerância-no-santander-cnab-240);
- `4` é a comissão de permanência: o banco cobra a própria taxa por dia de atraso, e o [valor dos juros](valor.md) vem vazio.

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
