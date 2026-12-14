# Valor da multa

O valor da multa cobrada por atraso. É [lido por padrão](../../../../conceitos.md#campo-lido-por-padrão-e-campo-extra) e é [opcional](../../../../conceitos.md#campo-opcional-e-campo-obrigatório) nos 14 [layouts](../../../../conceitos.md#formato-e-layout).

## `multa`

| Tipo     | O que traz                   | Validação  |
| -------- | ---------------------------- | ---------- |
| `number` | valor ou percentual da multa | só números |

Se o valor é em reais ou percentual do [valor do título](../titulo/vencimento-e-valor.md#valor_do_titulo), quem diz é o [código de multa](codigo.md).

O valor chega como [número com casas decimais](../../../../guia/03-lendo-arquivos.md#números-com-casas-decimais).

No Bradesco CNAB 400, a multa é sempre um percentual: o layout não aceita multa em reais.

No Sicredi CNAB 400, o arquivo tem um campo para a multa em reais e outro para a multa em percentual. A lib lê o campo que o código indica: o de reais com o código `A`, e o de percentual nos outros casos.

Nas espécies `31` e `32` do Banco do Brasil, o boleto não cobra multa, e a lib não lê o campo: veja [Espécies 31 e 32 do Banco do Brasil](README.md#espécies-31-e-32-do-banco-do-brasil).

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
