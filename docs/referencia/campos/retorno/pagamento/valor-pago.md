# Valor pago

O valor que o banco recebeu pelo boleto. É [opcional](../../../../conceitos.md#campo-opcional-e-campo-obrigatório): só vem quando houve pagamento.

## `valor_pago`

| Tipo     | O que traz                 | Validação  |
| -------- | -------------------------- | ---------- |
| `number` | o valor recebido, em reais | só números |

O valor chega como [número com casas decimais](../../../../guia/03-lendo-arquivos.md#números-com-casas-decimais). Zerado no arquivo, ele não aparece em `fields`.

Para saber se o boleto foi pago, use a [ocorrência](../ocorrencia/codigo.md), e não a presença do valor: ela também diz se o pagamento foi estornado ou ainda está pendente.

## Regras por banco

- **Itaú 400:** o arquivo traz o valor já sem a tarifa de cobrança, e a lib soma os dois. O valor só é lido quando o boleto foi pago, porque na baixa a mesma posição traz a tarifa.
- **Sicoob 240:** só é lido quando o boleto foi pago, porque a baixa por protesto repete o valor do boleto.
- **Caixa 400:** não inclui os juros e a multa, que vêm em [`juros_pagos` e `multa_paga`](juros-pagos-e-multa-paga.md).
- **Itaú 240:** a lib ainda não lê o campo. O manual não diz se a tarifa já foi descontada.

As regras do Itaú 400 e do Sicoob 240 vêm do que os bancos enviam na prática, e não do manual.

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
