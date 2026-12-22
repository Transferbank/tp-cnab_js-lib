# Campos extras

Alguns dados, como o e-mail do sacado e a parcela, não fazem parte da leitura padrão. Este guia mostra como lê-los com as listas de campos que a lib já traz. Para ler um dado que não está em nenhuma lista, veja [Escrevendo campos](05-escrevendo-campos.md).

## Lendo campos extras

Um [campo extra](../conceitos.md#campo-lido-por-padrão-e-campo-extra) só é lido quando você pede. Passe a lista de campos a `read()`:

```ts
import { CNAB_EMAIL_FIELDS } from '@fx55/cnab-lib-ts'

const cnab = cnabFile.read(CNAB_EMAIL_FIELDS)

cnab.boletos[0].fields.emails_do_sacado // ex: ['joao@example.com']
```

Os campos extras aparecem em `fields` junto com os lidos por padrão.

Para ler mais de uma lista, junte as listas:

```ts
import { CNAB_EMAIL_FIELDS, CNAB_TELEFONE_FIELDS } from '@fx55/cnab-lib-ts'

const cnab = cnabFile.read([...CNAB_EMAIL_FIELDS, ...CNAB_TELEFONE_FIELDS])

cnab.boletos[0].fields.emails_do_sacado // ex: ['joao@example.com']
cnab.boletos[0].fields.ddd_do_sacado // ex: '11'
cnab.boletos[0].fields.celular_do_sacado // ex: '900000000'
```

A mesma lista serve para a remessa de qualquer banco. Cada uma traz os campos de todos os bancos e formatos que têm o dado, e a lib usa só os do arquivo aberto.

Não use estas listas num [arquivo de retorno](../conceitos.md#remessa-e-retorno): as posições são outras, e os valores saem errados, sem nenhum erro.

## Campos disponíveis

| Lista                         | Campo                                                                       | O que traz                                                                                  | Tipo       |
| ----------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ---------- |
| `CNAB_EMAIL_FIELDS`           | [`emails_do_sacado`](../referencia/campos/remessa/sacado/contato.md)        | e-mails do sacado                                                                           | `string[]` |
| `CNAB_TELEFONE_FIELDS`        | [`ddd_do_sacado`](../referencia/campos/remessa/sacado/contato.md)           | DDD do celular do sacado                                                                    | `string`   |
| `CNAB_TELEFONE_FIELDS`        | [`celular_do_sacado`](../referencia/campos/remessa/sacado/contato.md)       | número do celular do sacado                                                                 | `string`   |
| `CNAB_SEU_NUMERO_FIELDS`      | [`seu_numero`](../referencia/campos/remessa/titulo/identificacao.md)        | [seu número](../conceitos.md#nosso-número-seu-número-e-uso-da-empresa)                      | `string`   |
| `CNAB_USO_DA_EMPRESA_FIELDS`  | [`uso_da_empresa`](../referencia/campos/remessa/titulo/identificacao.md)    | [uso da empresa](../conceitos.md#nosso-número-seu-número-e-uso-da-empresa)                  | `string`   |
| `CNAB_PARCELA_FIELDS`         | [`parcela`](../referencia/campos/remessa/titulo/parcela.md)                 | número da parcela                                                                           | `number`   |
| `CNAB_PARCELA_FIELDS`         | [`total_de_parcelas`](../referencia/campos/remessa/titulo/parcela.md)       | total de parcelas                                                                           | `number`   |
| `CNAB_DATA_DE_JUROS_FIELDS`   | [`data_de_juros`](../referencia/campos/remessa/juros/data.md#data_de_juros) | data de início dos juros                                                                    | `Date`     |
| `CNAB_DATA_DE_MULTA_FIELDS`   | [`data_de_multa`](../referencia/campos/remessa/multa/data.md#data_de_multa) | data de início da multa                                                                     | `Date`     |
| `CNAB_DESCONTOS_2_E_3_FIELDS` | [`codigo_de_desconto_2`](../referencia/campos/remessa/descontos/README.md)  | [código](../conceitos.md#código-e-significado) do [desconto 2](../conceitos.md#descontos)   | `string`   |
| `CNAB_DESCONTOS_2_E_3_FIELDS` | [`data_de_desconto_2`](../referencia/campos/remessa/descontos/README.md)    | data limite do desconto 2                                                                   | `Date`     |
| `CNAB_DESCONTOS_2_E_3_FIELDS` | [`valor_de_desconto_2`](../referencia/campos/remessa/descontos/README.md)   | [valor ou percentual](03-lendo-arquivos.md#valores-que-dependem-de-um-código) do desconto 2 | `number`   |
| `CNAB_DESCONTOS_2_E_3_FIELDS` | [`codigo_de_desconto_3`](../referencia/campos/remessa/descontos/README.md)  | código do desconto 3                                                                        | `string`   |
| `CNAB_DESCONTOS_2_E_3_FIELDS` | [`data_de_desconto_3`](../referencia/campos/remessa/descontos/README.md)    | data limite do desconto 3                                                                   | `Date`     |
| `CNAB_DESCONTOS_2_E_3_FIELDS` | [`valor_de_desconto_3`](../referencia/campos/remessa/descontos/README.md)   | [valor ou percentual](03-lendo-arquivos.md#valores-que-dependem-de-um-código) do desconto 3 | `number`   |

Para ler o seu número e o uso da empresa de uma vez, use `CNAB_IDENTIFICATION_FIELDS`, que junta as duas listas.

Nem todo banco e formato tem todos esses dados. O link de cada campo leva à página dele na referência, que diz quais têm.

## Validando com campos extras

`read()` valida também os campos extras que recebe. Para ver todos os erros antes de ler, passe a mesma lista a `validate()`, como segundo parâmetro:

```ts
const result = cnabFile.validate(true, CNAB_EMAIL_FIELDS)

if (result.isValid) {
  const cnab = cnabFile.read(CNAB_EMAIL_FIELDS)
}
```

Passe a lista aos dois métodos. Se só `read()` receber a lista, `validate()` pode dizer que o arquivo é válido e, logo em seguida, `read()` recusar o mesmo arquivo por causa de um campo extra.

## Quando um campo extra não aparece

Os campos das listas são [opcionais](../conceitos.md#campo-opcional-e-campo-obrigatório). Eles não aparecem em `fields` quando:

- vêm [vazios](../conceitos.md#preenchimento-e-campo-vazio) no arquivo;
- o [layout](../conceitos.md#formato-e-layout) do arquivo não tem o dado;
- no caso da parcela, a lib não a encontra no texto do boleto.

A parcela não é um campo do banco. A lib a procura no fim do uso da empresa e do seu número, onde quem emite o boleto costuma escrevê-la, como em `12345 1/3`. Se o texto não seguir um formato conhecido, `parcela` e `total_de_parcelas` não aparecem.

## Quando um campo extra causa erro

Ler uma lista a mais pode fazer `read()` recusar um arquivo que antes era aceito, porque os campos dela também são validados:

- **E-mail, telefone, datas e descontos:** um valor inválido é um erro, e o arquivo inteiro é recusado. A exceção são as datas de juros e de multa que, em alguns bancos, são tratadas como não informadas quando inválidas (veja [Datas](03-lendo-arquivos.md#datas)).
- **Seu número, uso da empresa e parcela:** nunca causam erro. O seu número e o uso da empresa aceitam qualquer texto, e a parcela que a lib não reconhece só não aparece.

O que cada campo aceita está na página dele na referência, com link na tabela de [campos disponíveis](#campos-disponíveis).
