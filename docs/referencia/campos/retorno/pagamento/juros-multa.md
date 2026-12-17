# Juros e multa

Os encargos que o banco recebeu pelo boleto, num valor só. Na maioria dos layouts são os juros e a multa juntos, e a lib não tem como dizer quanto é de cada um. Em alguns, o manual só confirma os juros: veja [Regras por banco](#regras-por-banco). Na remessa é diferente: [`juros`](../../remessa/juros/README.md) e [`multa`](../../remessa/multa/README.md) são campos separados.

O campo é [opcional](../../../../conceitos.md#campo-opcional-e-campo-obrigatório): só vem quando houve cobrança de encargos.

## `juros_multa`

| Tipo     | O que traz                  | Validação  |
| -------- | --------------------------- | ---------- |
| `number` | os encargos pagos, em reais | só números |

O valor chega como [número com casas decimais](../../../../guia/03-lendo-arquivos.md#números-com-casas-decimais). Zerado no arquivo, ele não aparece em `fields`.

## Regras por banco

- **Banco do Brasil, Bradesco, Santander e Sicoob 400:** o manual fala só em juros de mora, sem dizer se a multa vem junto.
- **Bradesco 400:** se um boleto com abatimento é pago depois do vencimento, o campo traz só o que os juros passam do abatimento.
- **Itaú 400:** só é lido quando o boleto foi pago, porque o banco já preenche esse valor no registro do boleto. Essa regra vem do que o banco envia na prática, e não do manual.
- **Itaú 240:** a lib ainda não lê o campo. O manual não diz se o valor também vem preenchido antes do pagamento.
- **Caixa 400 e Sicredi 400:** não têm este campo, porque mandam os dois valores separados, em [`juros_pagos` e `multa_paga`](juros-pagos-e-multa-paga.md).

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
