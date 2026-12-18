# Espécie do título

A [espécie do título](../../../../conceitos.md#espécie-do-título) diz o que deu origem à cobrança, como uma duplicata, uma nota promissória ou uma mensalidade escolar. No arquivo, ela vem como um código, e cada banco e formato tem a sua tabela.

## Campo

| Campo               | Tipo     | Leitura | Página              |
| ------------------- | -------- | ------- | ------------------- |
| `especie_do_titulo` | `string` | padrão  | [Código](codigo.md) |

## Páginas

- [Código](codigo.md): o campo, a validação, como traduzir o código com `getEspecieDoTitulo` e as espécies que mudam outros campos do boleto.
- [Tipos de espécie](tipos.md): o que quer dizer cada tipo de espécie.
- Os códigos que cada banco aceita, nos dois formatos:
  - [Banco do Brasil](banco-do-brasil.md)
  - [Bradesco](bradesco.md)
  - [Caixa](caixa.md)
  - [Itaú](itau.md)
  - [Santander](santander.md)
  - [Sicoob](sicoob.md)
  - [Sicredi](sicredi.md)

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
