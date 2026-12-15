# Sacado

Os dados de quem paga o boleto, o [sacado](../../../../conceitos.md#sacado), divididos em quatro páginas:

- [Nome](nome.md): o nome do sacado;
- [Documento](documento.md): o CPF ou o CNPJ, e como o tipo de inscrição diz qual dos dois é;
- [Endereço](endereco.md): rua, bairro, CEP, cidade e UF, com o que muda em cada banco;
- [Contato](contato.md): e-mail e celular, lidos como campos extras.

Todos os campos do sacado:

| Campo                 | Tipo       | Leitura | Página                    |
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
