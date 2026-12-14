# Parcela

O número da parcela e o total de parcelas do boleto. São [campos extras](../../../../conceitos.md#campo-lido-por-padrão-e-campo-extra), lidos com `CNAB_PARCELA_FIELDS` (veja o guia [Campos extras](../../../../guia/04-campos-extras.md)).

## Campos

| Chave               | Tipo     | O que traz        |
| ------------------- | -------- | ----------------- |
| `parcela`           | `number` | número da parcela |
| `total_de_parcelas` | `number` | total de parcelas |

Os dois existem nos 14 [layouts](../../../../conceitos.md#formato-e-layout) e são [opcionais](../../../../conceitos.md#campo-opcional-e-campo-obrigatório). Nunca recusam o arquivo.

## De onde vem a parcela

Nenhum layout tem um campo próprio para a parcela. Quem emite o boleto costuma escrevê-la no fim do [uso da empresa ou do seu número](identificacao.md), depois do número do documento, como em `12345 1/3`.

A lib procura a parcela nesses dois campos, nesta ordem:

1. no uso da empresa;
2. no seu número.

A parcela e o total vêm sempre do mesmo campo, o primeiro em que um formato conhecido aparece. Assim, a parcela de um campo nunca se mistura com o total do outro.

No Sicredi 400, que não tem uso da empresa, a lib procura só no seu número.

## Formatos reconhecidos

| No fim do campo         | Exemplo        | `parcela` | `total_de_parcelas` |
| ----------------------- | -------------- | --------- | ------------------- |
| espaço, `N/T`           | `12345 1/3`    | `1`       | `3`                 |
| traço, `N/T`            | `123456-1/3`   | `1`       | `3`                 |
| traço, `N`, espaço, `T` | `123456-2 5`   | `2`       | `5`                 |
| traço, `N`              | `XX12345-01`   | `1`       | não aparece         |
| ponto, `N`              | `12.345678.01` | `1`       | não aparece         |
| barra, `N`              | `XX:123/2`     | `2`       | não aparece         |

Os dois chegam como número inteiro, sem zeros à esquerda. Quando nenhum formato é encontrado, ou quando a parcela é `0`, nenhum dos dois aparece em `fields`.

## `parcela`

É uma leitura do texto que quem emitiu o boleto escreveu, e não um dado do banco. Para saber a parcela com certeza, guarde a relação entre o nosso número e a parcela no sistema que gera a remessa.

## `total_de_parcelas`

Só aparece quando o formato encontrado traz o total, como `1/3`.

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
