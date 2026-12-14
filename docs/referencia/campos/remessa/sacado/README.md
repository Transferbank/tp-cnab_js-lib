# Sacado

Os dados de quem paga o boleto, o [sacado](../../../../conceitos.md#sacado). Todos são [lidos por padrão](../../../../conceitos.md#campo-lido-por-padrão-e-campo-extra).

O [documento](documento.md) e o [contato](contato.md) do sacado têm páginas próprias.

## Campos

| Chave                | Tipo     | O que traz                 | Validação               |
| -------------------- | -------- | -------------------------- | ----------------------- |
| `nome_do_sacado`     | `string` | nome do sacado             | pelo menos 3 caracteres |
| `endereco_do_sacado` | `string` | rua, número e complemento  | não pode vir vazio      |
| `bairro_do_sacado`   | `string` | bairro                     | não pode vir vazio      |
| `cep_do_sacado`      | `string` | CEP                        | exatamente 8 dígitos    |
| `cidade_do_sacado`   | `string` | cidade                     | não pode vir vazio      |
| `uf_do_sacado`       | `string` | sigla do estado, como `SP` | exatamente 2 letras     |

Todos chegam como [texto](../../../../guia/03-lendo-arquivos.md#texto), sem os espaços que [completam o campo](../../../../conceitos.md#preenchimento-e-campo-vazio).

## Por banco e formato

- ✅ [obrigatório](../../../../conceitos.md#campo-opcional-e-campo-obrigatório): o campo precisa vir preenchido;
- ⚠️ opcional: o campo pode vir vazio, e então não aparece em `fields`;
- ❌ o [layout](../../../../conceitos.md#formato-e-layout) não tem o campo, e ele nunca aparece em `fields`.

| Banco e formato     | Nome | Endereço | Bairro | CEP | Cidade | UF |
| ------------------- | :--: | :------: | :----: | :-: | :----: | :-: |
| Banco do Brasil 240 |  ✅   |    ✅     |   ✅    |  ✅  |   ✅    | ✅  |
| Banco do Brasil 400 |  ✅   |    ✅     |   ✅    |  ✅  |   ✅    | ✅  |
| Bradesco 240        |  ✅   |    ✅     |   ✅    |  ✅  |   ✅    | ✅  |
| Bradesco 400        |  ✅   |    ✅     |   ❌   |  ✅  |   ❌   | ❌ |
| Caixa 240           |  ✅   |    ⚠️    |   ⚠️   |  ⚠️ |   ⚠️   | ⚠️ |
| Caixa 400           |  ✅   |    ✅     |   ✅    |  ✅  |   ✅    | ✅  |
| Itaú 240            |  ✅   |    ✅     |   ✅    |  ✅  |   ✅    | ✅  |
| Itaú 400            |  ✅   |    ✅     |   ✅    |  ✅  |   ✅    | ✅  |
| Santander 240       |  ✅   |    ✅     |   ✅    |  ✅  |   ✅    | ✅  |
| Santander 400       |  ✅   |    ✅     |   ✅    |  ✅  |   ✅    | ✅  |
| Sicoob 240          |  ✅   |    ✅     |   ✅    |  ✅  |   ✅    | ✅  |
| Sicoob 400          |  ✅   |    ✅     |   ✅    |  ✅  |   ✅    | ✅  |
| Sicredi 240         |  ✅   |    ✅     |   ❌   |  ✅  |   ✅    | ✅  |
| Sicredi 400         |  ✅   |    ✅     |   ❌   |  ✅  |   ❌   | ❌ |

### Notas da tabela

- **Bradesco 400:** o layout tem um único campo para o endereço completo, sem posições próprias para bairro, cidade e UF. Por isso, nesse layout:
  - tudo o que a empresa escrever no endereço, inclusive bairro e cidade, chega num texto só em `endereco_do_sacado`;
  - num arquivo do Bradesco 400, `bairro_do_sacado`, `cidade_do_sacado` e `uf_do_sacado` nunca aparecem em `fields`. Nos outros layouts que têm esses campos, eles são lidos normalmente.
- **Caixa 240:** no manual, o endereço, o bairro, o CEP, a cidade e a UF são opcionais quando quem emite e entrega o boleto é a própria empresa (notas G032 a G036). Por isso, a lib aceita esses campos vazios nesse layout.

## Regras de cada campo

As validações estão na [tabela de campos](#campos). Aqui ficam só as particularidades de cada um.

### `nome_do_sacado`

Sem regras além das da [tabela de campos](#campos).

### `endereco_do_sacado`

No Bradesco 400, o endereço completo, inclusive bairro e cidade, vem todo neste campo. Veja as [notas da tabela](#notas-da-tabela).

### `bairro_do_sacado`

No Banco do Brasil 240, o layout reserva 15 posições, mas o manual diz que o banco trata só as 12 primeiras, e a lib lê só essas.

### `cep_do_sacado`

Chega como texto, com os [zeros à esquerda](../../../../guia/03-lendo-arquivos.md#números-que-são-texto), como `'01310100'`.

### `cidade_do_sacado`

Sem regras além das da [tabela de campos](#campos).

### `uf_do_sacado`

A lib só confere se a UF tem 2 letras, e não se a sigla é de um estado. `XX` e `sp`, em minúsculas, também são aceitos.

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
