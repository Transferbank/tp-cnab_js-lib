# Valor pago

O valor que o banco recebeu pelo boleto. É [opcional](../../../../conceitos.md#campo-opcional-e-campo-obrigatório): só vem quando houve pagamento.

## `valor_pago`

| Tipo     | O que traz                 | Validação  |
| -------- | -------------------------- | ---------- |
| `number` | o valor recebido, em reais | só números |

O valor chega como [número com casas decimais](../../../../guia/03-lendo-arquivos.md#números-com-casas-decimais). Zerado no arquivo, ele não aparece em `fields`.

Para saber se o boleto foi pago, use a [ocorrência](../ocorrencia/codigo.md), e não a presença do valor: ela também diz se o pagamento foi estornado ou ainda está pendente.

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
