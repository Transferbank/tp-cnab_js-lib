# Ocorrência

A ocorrência diz o que aconteceu com o boleto e quando. Ela vem em dois campos do [arquivo de retorno](../../../../conceitos.md#remessa-e-retorno):

| Campo                  | Tipo     | O que traz      | Página              |
| ---------------------- | -------- | --------------- | ------------------- |
| `codigo_de_ocorrencia` | `string` | o que aconteceu | [Código](codigo.md) |
| `data_de_ocorrencia`   | `Date`   | quando          | em desenvolvimento  |

A lib ainda não lê o retorno de nenhum banco, mas já [traduz o código de ocorrência](codigo.md#traduzindo-o-código).
