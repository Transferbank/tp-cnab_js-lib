# Validando arquivos

Este guia mostra o que a validação devolve e como tratar cada tipo de problema. Para o uso básico de `validate()` e `read()`, veja [Primeiros passos](01-primeiros-passos.md).

## Erros de validação

`validate()` devolve um resultado com `isValid` e `errors`. Cada erro em `errors` traz:

| Propriedade  | O que é                                                              | Exemplo                                         |
| ------------ | -------------------------------------------------------------------- | ----------------------------------------------- |
| `errorType`  | `'line'` para erro de linha, `'field'` para erro de campo            | `'field'`                                       |
| `lineNumber` | a linha do erro, a partir de 0 ([Número da linha](#número-da-linha)) | `3`                                             |
| `message`    | a mensagem do erro, em português                                     | `'Nome do sacado espera ao menos 3 caracteres'` |

Os erros vêm nesta ordem:

1. os do cabeçalho do arquivo;
2. os do fechamento do arquivo, que é a última linha;
3. os dos boletos.

Em cada parte, os erros de linha vêm antes dos erros de campo. Por isso, `errors` não vem ordenado pelo número da linha, e `validate()`, que para no primeiro erro, pode apontar o fechamento antes de um boleto.

Para mostrar os erros na ordem do arquivo, ordene pela linha:

```ts
const sortedErrors = [...result.errors].sort((a, b) => a.lineNumber - b.lineNumber)
```

### Erros de linha

Um erro de linha diz que a linha inteira está fora do formato. A lib confere as linhas antes dos campos, e os erros de linha são:

| Erro                         | Formato   | Quando                                                                          |
| ---------------------------- | --------- | ------------------------------------------------------------------------------- |
| `CnabInvalidLineSizeError`   | 240 e 400 | a linha não tem o tamanho do formato, 240 ou 400 caracteres                     |
| `CnabInvalidLineStartError`  | 400       | o cabeçalho não começa com `0`, ou o fechamento não começa com `9`              |
| `CnabInvalidRecordTypeError` | 240       | o cabeçalho não tem o tipo `0`, ou o fechamento não tem o tipo `9`, na posição 8 |

Os dois últimos fazem a mesma conferência, a de que o [cabeçalho e o fechamento](../conceitos.md#cabeçalho-e-fechamento) estão no lugar, cada um no seu formato.

### Erros de campo

Um erro de campo diz que um campo da linha tem um valor inválido. Além do que todo erro traz, ele tem:

| Propriedade  | O que é                                               | Exemplo            |
| ------------ | ----------------------------------------------------- | ------------------ |
| `fieldKey`   | o nome do [campo](../conceitos.md#campo)     | `'nome_do_sacado'` |
| `fieldLabel` | o nome do campo para mostrar a uma pessoa             | `'Nome do sacado'` |
| `range`      | as posições do campo na linha, contadas a partir de 1 | `[34, 73]`         |

```ts
import { CnabFieldValidationError } from '@fx55/cnab-lib-ts'

const result = cnabFile.validate(true)

for (const error of result.errors) {
  const line = error.lineNumber + 1
  if (error instanceof CnabFieldValidationError) {
    const [start, end] = error.range
    console.log(`Linha ${line}, posições ${start} a ${end}: ${error.message}`)
  } else {
    console.log(`Linha ${line}: ${error.message}`)
  }
}
```

Para um arquivo com uma linha curta e um nome do sacado em branco, a saída é:

```
Linha 3: Tamanho de linha inválido: esperado 240, recebido 238
Linha 4, posições 34 a 73: Nome do sacado espera ao menos 3 caracteres
```

## Número da linha

`lineNumber` é a posição da linha entre as linhas que a lib leu, começando em 0. A linha 0 é a primeira do arquivo, o cabeçalho.

Para mostrar o número a uma pessoa, some 1:

```ts
console.log(`Linha ${error.lineNumber + 1}: ${error.message}`)
```

A mensagem de `CnabInvalidFileException` já mostra o número somado.

As linhas vazias saem na abertura e não entram na contagem. Se o arquivo tiver linhas vazias no meio, cada linha depois delas fica com um número menor do que o editor mostra: um a menos para cada linha vazia que veio antes.

## Exceções

Problemas que impedem o processamento do arquivo lançam exceções. Todas estendem `CnabException`:

| Exceção                               | Quando                                                |
| ------------------------------------- | ----------------------------------------------------- |
| `CnabMinimumLinesNotReachedException` | o arquivo tem menos de 3 linhas                       |
| `CnabFormatNotRecognizedException`    | a primeira linha não tem 240 nem 400 caracteres       |
| `CnabFileTypeNotRecognizedException`  | o cabeçalho não diz se é remessa ou retorno           |
| `CnabBankCodeNotFoundException`       | o código do banco no cabeçalho não é reconhecido      |
| `CnabBankSchemaNotFoundException`     | a lib ainda não lê aquele banco, formato ou tipo      |
| `CnabInvalidFileException`            | `read()` encontrou um erro de validação               |

As cinco primeiras são lançadas na abertura do arquivo. A última é lançada por `read()` e traz em `errors` só o primeiro erro encontrado.

```ts
import { CnabException, CnabInvalidFileException, openCnabFile } from '@fx55/cnab-lib-ts'

try {
  const cnabFile = await openCnabFile(file)
  const cnab = cnabFile.read()
} catch (error) {
  if (error instanceof CnabInvalidFileException) {
    console.log(error.errors)
  } else if (error instanceof CnabException) {
    console.log(error.message)
  }
}
```

## Validar antes de ler

`read()` para no primeiro erro. Para mostrar todos os problemas do arquivo de uma vez, valide antes de ler:

```ts
const result = cnabFile.validate(true)

if (!result.isValid) {
  // mostre result.errors
} else {
  const cnab = cnabFile.read()
}
```
