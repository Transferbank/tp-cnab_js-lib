# Nome do sacado

O nome de quem paga o boleto, o [sacado](../../../../conceitos.md#sacado). É [lido por padrão](../../../../conceitos.md#campo-lido-por-padrão-e-campo-extra) e é [obrigatório](../../../../conceitos.md#campo-opcional-e-campo-obrigatório) nos 14 [layouts](../../../../conceitos.md#formato-e-layout).

## `nome_do_sacado`

| Tipo     | O que traz     | Validação               |
| -------- | -------------- | ----------------------- |
| `string` | nome do sacado | pelo menos 3 caracteres |

O nome chega como [texto](../../../../guia/03-lendo-arquivos.md#texto), sem os espaços que [completam o campo](../../../../conceitos.md#preenchimento-e-campo-vazio). Letras e acentos ficam como estão no arquivo.

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
