# Título

Os dados do boleto, que nos manuais também é chamado de [título](../../../../conceitos.md#boleto). A espécie do título tem uma página própria, em [Espécie do título](../especie-do-titulo/README.md).

Os campos estão divididos em três páginas:

- [Vencimento e valor](vencimento-e-valor.md): quando o boleto vence e quanto vale;
- [Identificação](identificacao.md): os campos que ligam o boleto ao banco e à empresa;
- [Parcela](parcela.md): parcela e total, lidos do texto do uso da empresa ou do seu número.

Todos os campos do título:

| Chave                | Tipo     | Leitura | Página                                      |
| -------------------- | -------- | ------- | ------------------------------------------- |
| `data_de_vencimento` | `Date`   | padrão  | [Vencimento e valor](vencimento-e-valor.md) |
| `valor_do_titulo`    | `number` | padrão  | [Vencimento e valor](vencimento-e-valor.md) |
| `nosso_numero`       | `string` | padrão  | [Identificação](identificacao.md)           |
| `seu_numero`         | `string` | extra   | [Identificação](identificacao.md)           |
| `uso_da_empresa`     | `string` | extra   | [Identificação](identificacao.md)           |
| `parcela`            | `number` | extra   | [Parcela](parcela.md)                       |
| `total_de_parcelas`  | `number` | extra   | [Parcela](parcela.md)                       |

Na coluna "Leitura", **padrão** é um campo lido em toda leitura, e **extra** é um campo lido só quando a lista dele é passada a `validate()` e `read()` (veja [Campo lido por padrão e campo extra](../../../../conceitos.md#campo-lido-por-padrão-e-campo-extra)).
