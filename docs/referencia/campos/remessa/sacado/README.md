# Sacado

Os dados de quem paga o boleto, o [sacado](../../../../conceitos.md#sacado), divididos em quatro páginas:

| Chave                 | Tipo       | Leitura | Página                    |
| --------------------- | ---------- | ------- | ------------------------- |
| `nome_do_sacado`      | `string`   | padrão  | [Nome](nome.md)           |
| `documento_do_sacado` | `string`   | padrão  | [Documento](documento.md) |
| `endereco_do_sacado`  | `string`   | padrão  | [Endereço](endereco.md)   |
| `bairro_do_sacado`    | `string`   | padrão  | [Endereço](endereco.md)   |
| `cep_do_sacado`       | `string`   | padrão  | [Endereço](endereco.md)   |
| `cidade_do_sacado`    | `string`   | padrão  | [Endereço](endereco.md)   |
| `uf_do_sacado`        | `string`   | padrão  | [Endereço](endereco.md)   |
| `emails_do_sacado`    | `string[]` | extra   | [Contato](contato.md)     |
| `ddd_do_sacado`       | `string`   | extra   | [Contato](contato.md)     |
| `celular_do_sacado`   | `string`   | extra   | [Contato](contato.md)     |

Na coluna "Leitura", **padrão** é um campo lido em toda leitura, e **extra** é um campo lido só quando a lista dele é passada a `validate()` e `read()` (veja [Campo lido por padrão e campo extra](../../../../conceitos.md#campo-lido-por-padrão-e-campo-extra)).
