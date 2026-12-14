# Contato do sacado

O e-mail e o telefone celular do [sacado](../../../../conceitos.md#sacado). São [campos extras](../../../../conceitos.md#campo-lido-por-padrão-e-campo-extra): só aparecem em `fields` quando a lista do campo é passada a `validate()` e `read()` (veja o guia [Campos extras](../../../../guia/04-campos-extras.md)).

## Campos

| Chave               | Tipo       | Lista                  | O que traz                  | Validação                            |
| ------------------- | ---------- | ---------------------- | --------------------------- | ------------------------------------ |
| `emails_do_sacado`  | `string[]` | `CNAB_EMAIL_FIELDS`    | e-mails do sacado           | cada e-mail com `@` e sem espaços    |
| `ddd_do_sacado`     | `string`   | `CNAB_TELEFONE_FIELDS` | DDD do celular              | exatamente 2 dígitos                 |
| `celular_do_sacado` | `string`   | `CNAB_TELEFONE_FIELDS` | número do celular, sem DDD  | 8 ou 9 dígitos                       |

O DDD e o celular chegam como [texto](../../../../guia/03-lendo-arquivos.md#números-que-são-texto), com os zeros à esquerda. Só com zeros, contam como [vazios](../../../../conceitos.md#preenchimento-e-campo-vazio).

## Por banco e formato

- ⚠️ opcional: o campo pode vir vazio, e então não aparece em `fields`;
- ❌ o [layout](../../../../conceitos.md#formato-e-layout) não tem o campo, e ele nunca aparece em `fields`.

| Banco e formato     | E-mail | DDD | Celular |
| ------------------- | :----: | :-: | :-----: |
| Banco do Brasil 240 |   ⚠️   |  ⚠️ |    ⚠️   |
| Banco do Brasil 400 |   ⚠️   |  ❌  |    ❌    |
| Bradesco 240        |   ⚠️   |  ⚠️ |    ⚠️   |
| Bradesco 400        |   ❌    |  ❌  |    ❌    |
| Caixa 240           |   ⚠️   |  ⚠️ |    ⚠️   |
| Caixa 400           |   ⚠️   |  ⚠️ |    ⚠️   |
| Itaú 240            |   ❌    |  ❌  |    ❌    |
| Itaú 400            |   ⚠️   |  ❌  |    ❌    |
| Santander 240       |   ❌    |  ❌  |    ❌    |
| Santander 400       |   ❌    |  ❌  |    ❌    |
| Sicoob 240          |   ❌    |  ❌  |    ❌    |
| Sicoob 400          |   ❌    |  ❌  |    ❌    |
| Sicredi 240         |   ❌    |  ❌  |    ❌    |
| Sicredi 400         |   ❌    |  ❌  |    ❌    |

Os três campos são [opcionais](../../../../conceitos.md#campo-opcional-e-campo-obrigatório) em todos os layouts que os têm. Quando preenchidos, são validados, e um valor inválido recusa o arquivo.

### Notas da tabela

- **Banco do Brasil 240:** o e-mail pode vir em dois segmentos, o S e o Y. A lib junta os dois numa lista só, sem repetir endereço. O celular tem só 8 dígitos.
- **Banco do Brasil 240 e 400:** o campo de e-mail pode trazer mais de um endereço, separados por `;`. Cada um vira um item da lista.

## Regras de cada campo

As validações estão na [tabela de campos](#campos). Aqui ficam só as particularidades de cada um.

### `emails_do_sacado`

Chega sempre como lista, mesmo com um e-mail só, como `['joao@example.com']`. Só no Banco do Brasil a lista pode ter mais de um item.

A validação só confere se cada e-mail tem `@` e não tem espaços. Ela não confere se o endereço existe.

### `ddd_do_sacado`

Sem regras além das da [tabela de campos](#campos).

### `celular_do_sacado`

No Banco do Brasil 240, o celular precisa ter exatamente 8 dígitos. Nos outros layouts, 8 ou 9.

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
