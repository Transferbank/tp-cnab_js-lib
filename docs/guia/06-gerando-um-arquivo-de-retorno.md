# Gerando um arquivo de retorno

Este guia mostra como gerar um [arquivo de retorno](../conceitos.md#remessa-e-retorno) CNAB 400, de qualquer banco que a lib lê. A remessa e o CNAB 240 ainda não podem ser escritos.

## Escrevendo os boletos

Monte um `Cnab` com os boletos e passe-o a `CnabWriter.write()`, com o banco, o formato e o tipo do arquivo:

```ts
import { Cnab, CnabBank, CnabBoleto, CnabFileType, CnabFormat, CnabWriter } from '@fx55/cnab-lib-ts'

const cnab = new Cnab({
  boletos: [
    new CnabBoleto({ fields: { codigo_de_ocorrencia: '02' } }), // boleto registrado
    new CnabBoleto({ fields: { codigo_de_ocorrencia: '06', valor_pago: 102.5 } }) // boleto pago
  ]
})

const lines = CnabWriter.write(cnab, CnabBank.BANCODOBRASIL, CnabFormat.CNAB400, CnabFileType.RETORNO)
```

`lines` traz as linhas do arquivo: o [cabeçalho](../conceitos.md#cabeçalho-e-fechamento), uma linha por boleto e o fechamento.

Grave o arquivo em Latin-1. Em UTF-8, uma letra como o `Ç` ocupa dois lugares, e a linha fica com o tamanho errado:

```ts
import { writeFileSync } from 'node:fs'

writeFileSync('retorno.ret', lines.join('\r\n'), 'latin1')
```

## O que informar

Os campos são os mesmos da leitura do retorno daquele banco, com os mesmos nomes e tipos (veja [Campos do retorno](../referencia/campos/retorno/README.md)). O `codigo_de_ocorrencia` é obrigatório, e os outros ficam vazios no arquivo se você não os informar. Informar um [campo extra](../conceitos.md#campo-lido-por-padrão-e-campo-extra) ou um [campo próprio](05-escrevendo-campos.md) é um erro.

O [código de ocorrência](../referencia/campos/retorno/ocorrencia/codigo.md) muda de banco para banco: um boleto pago é `06` no Banco do Brasil e `21` na Caixa. Os códigos de cada banco estão no manual dele e, separados por grupo, em `src/cnab/bank/<banco>/cnab/cnab400/retorno/ocorrencia-table.ts`, no repositório da lib.

O que é igual em todo arquivo do banco, como o tipo do registro, o nome do banco e o número de cada linha, a lib preenche.

> **Em desenvolvimento:** por enquanto, o arquivo sai sem os dados que identificam cada boleto, como o nosso número, e sem os dados da empresa e as datas no cabeçalho. A lib consegue ler o arquivo, mas outro sistema pode recusá-lo.

## Quando a escrita é recusada

A lib confere o arquivo pronto com as mesmas regras da leitura e nunca ajusta um valor para caber: se algo está errado, ela lança uma exceção e não devolve nenhuma linha.

| Exceção                               | Quando                                               |
| ------------------------------------- | ---------------------------------------------------- |
| `CnabWriteNotSupportedException`      | o arquivo é CNAB 240 ou de remessa                   |
| `CnabMinimumLinesNotReachedException` | não há nenhum boleto                                 |
| `CnabInvalidFileException`            | um campo não pode ser escrito, ou falta a ocorrência |

Em `CnabInvalidFileException`, `errors` traz o primeiro problema, com o campo, a linha e o motivo, em `code`:

| `CnabFieldErrorCode`     | O que aconteceu                                                                     |
| ------------------------ | ----------------------------------------------------------------------------------- |
| `FIELD_NOT_IN_LAYOUT`    | o banco não tem aquele campo, ou a lib ainda não o lê                               |
| `VALUE_NOT_WRITABLE`     | o valor é de outro tipo, não cabe no campo, é negativo ou tem mais de 2 casas       |
| `WRITTEN_VALUE_MISMATCH` | a lib não leria de volta o valor informado, como um `valor_pago` numa baixa do Itaú |
| `INVALID_FORMAT`         | o código de ocorrência está vazio ou tem caracteres inválidos                       |
