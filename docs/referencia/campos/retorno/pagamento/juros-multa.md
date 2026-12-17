# Juros e multa

Os juros e a multa que o banco recebeu pelo boleto. O arquivo traz os dois num valor só, e a lib não tem como dizer quanto é de cada um. Na remessa é diferente: [`juros`](../../remessa/juros/README.md) e [`multa`](../../remessa/multa/README.md) são campos separados.

O campo é [opcional](../../../../conceitos.md#campo-opcional-e-campo-obrigatório): só vem quando houve cobrança de encargos.

## `juros_multa`

| Tipo     | O que traz                         | Validação  |
| -------- | ---------------------------------- | ---------- |
| `number` | os juros e a multa pagos, em reais | só números |

O valor chega como [número com casas decimais](../../../../guia/03-lendo-arquivos.md#números-com-casas-decimais). Zerado no arquivo, ele não aparece em `fields`.

## Regras por banco

Por enquanto, a lib lê o campo só no Banco do Brasil, nos dois formatos.

- **Banco do Brasil 400:** o manual fala só em juros de mora, sem dizer se a multa vem junto.

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
