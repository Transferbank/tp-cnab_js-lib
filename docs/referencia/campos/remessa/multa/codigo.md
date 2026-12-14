# Código de multa

O código diz como ler o [valor da multa](valor.md): em reais ou como percentual. É [lido por padrão](../../../../conceitos.md#campo-lido-por-padrão-e-campo-extra) e é [opcional](../../../../conceitos.md#campo-opcional-e-campo-obrigatório). Os layouts sem o campo estão em [Por banco e formato](README.md#por-banco-e-formato).

## `codigo_de_multa`

| Tipo     | O que traz                 | Validação                    |
| -------- | -------------------------- | ---------------------------- |
| `string` | como o valor deve ser lido | um código da tabela do banco |

O código chega como [texto](../../../../guia/03-lendo-arquivos.md#texto). Cada banco tem a própria tabela; um código fora dela recusa o arquivo.

O código `0` é tratado como vazio. A exceção são os layouts cujo manual define `0` como sem multa: Bradesco CNAB 400, Caixa CNAB 240, Itaú CNAB 240 e 400 e Sicoob CNAB 240. Neles, o campo traz `'0'`, e `getTipoDeMulta` devolve `ISENTO`.

Nas espécies `31` e `32` do Banco do Brasil, o boleto não cobra multa, e a lib não lê o campo: veja [Espécies 31 e 32 do Banco do Brasil](README.md#espécies-31-e-32-do-banco-do-brasil).

## Tipo de multa

O mesmo código tem significados diferentes em cada banco, e a lib chama o significado de **tipo** (veja [Código e significado](../../../../conceitos.md#código-e-significado)). Para não depender dos códigos de cada banco, traduza o código com `getTipoDeMulta` (veja [Valores que dependem de um código](../../../../guia/03-lendo-arquivos.md#valores-que-dependem-de-um-código)):

```ts
import { getTipoDeMulta } from '@fx55/cnab-lib-ts'

for (const boleto of cnabFile.read().boletos) {
  const codigo = (boleto.fields.codigo_de_multa as string | undefined) ?? null
  getTipoDeMulta(cnabFile.bank, cnabFile.format, codigo) // ex: CnabTipoDeMulta.PERCENTUAL
}
```

| Tipo de multa | Significado do valor da multa                                                         |
| ------------- | ------------------------------------------------------------------------------------- |
| `VALOR_FIXO`  | valor em reais, cobrado uma vez                                                       |
| `PERCENTUAL`  | percentual sobre o [valor do título](../titulo/vencimento-e-valor.md#valor_do_titulo) |
| `ISENTO`      | o boleto não cobra multa                                                              |
| `OUTRO`       | código sem um desses tipos como equivalente                                           |

Exemplos de código e valor lidos juntos, num boleto de R$ 200,00:

| Banco e formato | `codigo_de_multa` | `multa` | Tipo de multa | O boleto cobra |
| --------------- | ----------------- | ------- | ------------- | -------------- |
| Bradesco 240    | `'1'`             | `10`    | `VALOR_FIXO`  | R$ 10,00       |
| Bradesco 240    | `'2'`             | `2`     | `PERCENTUAL`  | 2%, R$ 4,00    |
| Itaú 240        | `'0'`             | não vem | `ISENTO`      | nada de multa  |
| Caixa 400       | não tem o campo   | `5`     | `VALOR_FIXO`  | R$ 5,00        |
| Sicredi 400     | não vem           | `2`     | `PERCENTUAL`  | 2%, R$ 4,00    |

A lib não confere se o código combina com o valor. O arquivo é aceito nos dois casos abaixo, e quem lê decide como tratá-los:

- código de isento com valor preenchido, como `'0'` e `2` no Itaú 240;
- código de cobrança sem valor, como `'2'` sem `multa` no Bradesco 240.

O que `getTipoDeMulta` devolve:

- **Código da tabela:** o tipo do código.
- **Código vazio, num layout com o campo:** `null`. O arquivo não informou o tipo, e quem decide é o banco. A exceção é o Sicredi CNAB 400, cujo manual diz que o código vazio vale como percentual: lá, a função devolve `PERCENTUAL`.
- **Layout sem o campo:** o tipo fixo do layout, mesmo que o boleto não tenha multa. Confira o [valor](valor.md) para saber se há multa.

## Códigos de cada banco

| Banco e formato     | `VALOR_FIXO` | `PERCENTUAL` | `ISENTO` |
| ------------------- | :----------: | :----------: | :------: |
| Banco do Brasil 240 |     `1`      |     `2`      |          |
| Banco do Brasil 400 |     `1`      |     `2`      |   `9`    |
| Bradesco 240        |     `1`      |     `2`      |          |
| Bradesco 400        |              |     `2`      |   `0`    |
| Caixa 240           |     `1`      |     `2`      |   `0`    |
| Itaú 240            |     `1`      |     `2`      |   `0`    |
| Itaú 400            |     `1`      |     `2`      |   `0`    |
| Santander 240       |     `1`      |     `2`      |          |
| Santander 400       |              |     `4`      |          |
| Sicoob 240          |     `1`      |     `2`      |   `0`    |
| Sicredi 240         |     `1`      |     `2`      |          |
| Sicredi 400         |     `A`      |     `B`      |          |

- **Bradesco CNAB 400:** só aceita multa em percentual.
- **Santander CNAB 400:** o código é sempre `4`, multa em percentual.
- **Banco do Brasil CNAB 400:** o manual chama o código `9` de dispensa da multa, que quer dizer não cobrar multa. Por isso, a lib traduz `9` como `ISENTO`.

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
