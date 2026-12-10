# Primeiros passos

Este guia mostra o caminho básico: instalar a lib, abrir um [arquivo de remessa](../conceitos.md#remessa-e-retorno), validar o arquivo e ler os boletos.

## Instalação

```bash
npm install @fx55/cnab-lib-ts
```

ou

```bash
yarn add @fx55/cnab-lib-ts
```

Requer Node.js 18 ou mais recente.

## Abrindo um arquivo

A partir de um `File`, como o de um input de upload:

```ts
import { openCnabFile } from '@fx55/cnab-lib-ts'

const cnabFile = await openCnabFile(file)
```

A partir das linhas do arquivo, como quando ele é lido do disco no backend:

```ts
import { readFileSync } from 'node:fs'
import { openCnabFileFromLines } from '@fx55/cnab-lib-ts'

const content = readFileSync('remessa.rem', 'latin1')
const allLines = content.split(/\r?\n/)
const lines = allLines.filter(line => line.length > 0)
const cnabFile = openCnabFileFromLines(lines)
```

Leia o arquivo em `latin1` e tire as linhas vazias, como no exemplo. É o que `openCnabFile` faz por dentro, e assim cada linha chega à lib com o tamanho certo.

Ao abrir, a lib descobre o banco, o [formato](../conceitos.md#formato) e a quantidade de [boletos](../conceitos.md#boleto) pelo próprio conteúdo do arquivo:

```ts
cnabFile.bank // ex: CnabBank.BRADESCO
cnabFile.format // ex: CnabFormat.CNAB240
cnabFile.boletoCount // ex: 3
```

A abertura lança uma exceção quando:

- o arquivo tem menos de 3 linhas;
- o formato não é reconhecido;
- o banco não é reconhecido;
- a lib ainda não lê aquele formato para aquele banco.

As exceções estão no guia [Validando arquivos](02-validando-arquivos.md).

## Validando o arquivo

```ts
const result = cnabFile.validate()

result.isValid // true ou false
result.errors // erros encontrados, vazio se o arquivo for válido
```

Por padrão, a validação para no primeiro erro. Para receber todos os erros do arquivo, passe `true`:

```ts
const result = cnabFile.validate(true)
```

Se um campo vazio é erro ou não depende do campo:

- **[Campo opcional](../conceitos.md#campo-opcional-e-campo-obrigatório):** o vazio é aceito. O campo só é validado quando vem preenchido.
- **[Campo obrigatório](../conceitos.md#campo-opcional-e-campo-obrigatório):** o vazio é um erro, como em `nome_do_sacado` ou `valor_do_titulo`.

O que cada erro traz está no guia [Validando arquivos](02-validando-arquivos.md).

## Lendo os boletos

```ts
const cnab = cnabFile.read()

for (const boleto of cnab.boletos) {
  boleto.fields.nome_do_sacado // ex: 'JOAO EXEMPLO SILVA'
  boleto.fields.valor_do_titulo // ex: 150.75
  boleto.fields.data_de_vencimento // Date, ex: 15/12/2026
}
```

`read()` valida o arquivo antes de ler e lança `CnabInvalidFileException` no primeiro erro que encontrar. Para ver todos os erros do arquivo, chame `validate(true)` antes de ler.

Cada boleto traz em `fields` os valores dos campos, pela [chave](../conceitos.md#campo-e-chave) de cada campo. Os valores já vêm convertidos em texto (`string`), número (`number`) ou data (`Date`). O valor do título vem em reais, com centavos. Um campo vazio no arquivo, ou, em alguns campos, preenchido só com zeros, não aparece em `fields`.

As chaves e as regras de cada campo estão na [referência dos campos](../referencia/campos/README.md). Para ler campos além dos [lidos por padrão](../conceitos.md#campo-lido-por-padrão-e-campo-extra), veja o guia [Campos extras](04-campos-extras.md).

### Valores que dependem de um código

O valor de alguns campos depende de um código que vem no próprio boleto: o mesmo número pode ser um valor em reais ou um percentual, conforme esse código. Antes de usar estes campos, leia a referência de cada um:

- [Juros](../referencia/campos/remessa/juros.md)
- [Multa](../referencia/campos/remessa/multa.md)
- [Descontos](../referencia/campos/remessa/descontos.md)
