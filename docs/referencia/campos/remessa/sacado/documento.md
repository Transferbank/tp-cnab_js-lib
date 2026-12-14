# Documento do sacado

O CPF ou o CNPJ do [sacado](../../../../conceitos.md#sacado). É [lido por padrão](../../../../conceitos.md#campo-lido-por-padrão-e-campo-extra) e é [obrigatório](../../../../conceitos.md#campo-opcional-e-campo-obrigatório) nos 14 [layouts](../../../../conceitos.md#formato-e-layout).

## `documento_do_sacado`

| Tipo     | O que traz  | Validação                                        |
| -------- | ----------- | ------------------------------------------------ |
| `string` | CPF ou CNPJ | CPF ou CNPJ válido, conforme o tipo de inscrição |

### Tipo de inscrição

Ao lado do documento, o arquivo traz o **tipo de inscrição**, um código que diz se o documento é um CPF ou um CNPJ. É por ele que a lib sabe como ler e validar o documento:

| Formato  | CPF  | CNPJ |
| -------- | :--: | :--: |
| CNAB 240 | `1`  | `2`  |
| CNAB 400 | `01` | `02` |

Com qualquer outro tipo de inscrição, o documento é recusado. As exceções estão nas [notas por banco](#notas-por-banco).

### Validação

- **CPF:** 11 dígitos, com os dígitos verificadores corretos.
- **CNPJ:** 14 caracteres, com os dígitos verificadores corretos. Os 12 primeiros podem ter letras, como no CNPJ alfanumérico.

Um documento com todos os caracteres iguais, como `11111111111`, é recusado.

### Zeros de preenchimento

O campo tem mais posições do que o documento. A lib tira só os zeros que [preenchem o campo](../../../../conceitos.md#preenchimento-e-campo-vazio): o CPF chega com 11 caracteres e o CNPJ com 14, com os zeros que fazem parte do número. No CNAB 240, por exemplo, o campo tem 15 posições:

| Documento | No arquivo        | Em `fields`        |
| --------- | ----------------- | ------------------ |
| CPF       | `000001234567890` | `'01234567890'`    |
| CNPJ      | `001234567000195` | `'01234567000195'` |

O documento chega como [texto](../../../../guia/03-lendo-arquivos.md#números-que-são-texto), para manter os zeros à esquerda.

## Notas por banco

- **Banco do Brasil 240:** o tipo de inscrição `0` também é lido como CNPJ.
- **Banco do Brasil 400:** o tipo de inscrição `00` quer dizer sacado isento. Nesse caso, o documento é lido como está no arquivo e não é validado.
- **Sicredi 400:** o tipo de inscrição tem um caractere só: `1` para CPF e `2` para CNPJ.

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
