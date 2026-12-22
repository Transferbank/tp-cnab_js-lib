# Identificação do boleto

Estes campos dizem de qual boleto da remessa o retorno fala. O que cada um identifica e qual usar está em [Nosso número, seu número e uso da empresa](../../../conceitos.md#nosso-número-seu-número-e-uso-da-empresa).

## Campos

| Campo            | Tipo     | O que traz                            | Validação |
| ---------------- | -------- | ------------------------------------- | --------- |
| `seu_numero`     | `string` | o seu número informado na remessa     | nenhuma   |
| `uso_da_empresa` | `string` | o uso da empresa informado na remessa | nenhuma   |

Chegam como [texto](../../../guia/03-lendo-arquivos.md#números-que-são-texto), com os zeros à esquerda. São [opcionais](../../../conceitos.md#campo-opcional-e-campo-obrigatório): vazios ou só com zeros no arquivo, não aparecem em `fields`.

## Ao gerar um arquivo

O texto sai em maiúsculas e sem acentos. Um texto maior que o campo é recusado, e não cortado:

- `seu_numero`: até 10 caracteres;
- `uso_da_empresa`: até 25 caracteres.

## Regras por banco

- **Banco do Brasil 400:** na cobrança compartilhada (carteiras 16 e 18), o `seu_numero` começa com o número do convênio de origem do crédito, e não com o seu número.
- **Sicredi 400:** não tem o `uso_da_empresa`.

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
