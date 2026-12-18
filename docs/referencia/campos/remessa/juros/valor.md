# Valor dos juros

O valor dos juros cobrados por atraso. É [lido por padrão](../../../../conceitos.md#campo-lido-por-padrão-e-campo-extra) e é [opcional](../../../../conceitos.md#campo-opcional-e-campo-obrigatório) nos 14 [layouts](../../../../conceitos.md#formato-e-layout).

## `juros`

| Tipo     | O que traz                    | Validação  |
| -------- | ----------------------------- | ---------- |
| `number` | valor ou percentual dos juros | só números |

Se o valor é em reais ou percentual, por dia ou por mês, quem diz é o [código de juros](codigo.md).

O valor chega como [número com casas decimais](../../../../guia/03-lendo-arquivos.md#números-com-casas-decimais).

Nas espécies `31` e `32` do Banco do Brasil, o boleto não cobra juros, e a lib não lê o campo: veja [Espécies 31 e 32 do Banco do Brasil](README.md#espécies-31-e-32-do-banco-do-brasil).

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
