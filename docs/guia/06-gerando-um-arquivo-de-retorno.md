# Gerando um arquivo de retorno

Este guia mostra como gerar um [arquivo de retorno](../conceitos.md#remessa-e-retorno) CNAB 400, de qualquer banco que a lib lê. A remessa e o CNAB 240 ainda não podem ser escritos.

## Escrevendo os boletos

Monte um `Cnab` com os boletos e passe-o a `CnabWriter.write()`, com o banco, o formato e o tipo do arquivo:

```ts
import { Cnab, CnabBank, CnabBoleto, CnabFileType, CnabFormat, CnabWriter } from '@fx55/cnab-lib-ts'

const cnab = new Cnab({
  boletos: [
    new CnabBoleto({
      fields: {
        codigo_de_ocorrencia: '02' // boleto registrado
      }
    }),
    new CnabBoleto({
      fields: {
        codigo_de_ocorrencia: '06', // boleto pago
        data_de_ocorrencia: new Date(2026, 5, 3), // 03/06/2026
        valor_pago: 102.5
      }
    })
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

Os campos têm os mesmos nomes e tipos da leitura. O link leva à página de cada um. Quando o campo pede um cuidado na hora de escrever, ele está lá, em "Ao gerar um arquivo":

| Campo                                                                               | Tipo     | Obrigatório | Bancos                       |
| ----------------------------------------------------------------------------------- | -------- | ----------- | ---------------------------- |
| [`codigo_de_ocorrencia`](../referencia/campos/retorno/ocorrencia/codigo.md)         | `string` | sim         | todos                        |
| [`data_de_ocorrencia`](../referencia/campos/retorno/ocorrencia/data.md)             | `Date`   | não         | todos                        |
| [`juros_multa`](../referencia/campos/retorno/pagamento/juros-multa.md)              | `number` | não         | todos, menos Caixa e Sicredi |
| [`juros_pagos`](../referencia/campos/retorno/pagamento/juros-pagos-e-multa-paga.md) | `number` | não         | Caixa e Sicredi              |
| [`multa_paga`](../referencia/campos/retorno/pagamento/juros-pagos-e-multa-paga.md)  | `number` | não         | Caixa e Sicredi              |
| [`nosso_numero`](../referencia/campos/retorno/identificacao.md)                     | `string` | não         | todos                        |
| [`seu_numero`](../referencia/campos/retorno/identificacao.md)                       | `string` | não         | todos                        |
| [`uso_da_empresa`](../referencia/campos/retorno/identificacao.md)                   | `string` | não         | todos, menos Sicredi         |
| [`valor_pago`](../referencia/campos/retorno/pagamento/valor-pago.md)                | `number` | não         | todos                        |

Um campo que não é obrigatório fica vazio no arquivo se você não o informar. Informar um campo que o banco não tem, um [campo extra](../conceitos.md#campo-lido-por-padrão-e-campo-extra) ou um [campo próprio](05-escrevendo-campos.md) é um erro.

O que é igual em todo arquivo do banco, como o tipo do registro, o nome do banco e o número de cada linha, a lib preenche.

> **Em desenvolvimento:** por enquanto, o arquivo sai sem o valor do boleto, sem a data de crédito e sem os dados da empresa e as datas no cabeçalho. A lib consegue ler o arquivo, mas outro sistema pode recusá-lo.

## Os campos do seu banco

`CnabWriter.template()` devolve um `Cnab` pronto para copiar, com um boleto que traz todos os campos que a lib escreve para o banco, um valor de exemplo e o tipo de cada um:

```ts
console.log(CnabWriter.template(CnabBank.BANCODOBRASIL, CnabFormat.CNAB400, CnabFileType.RETORNO))
```

```ts
const cnab = new Cnab({
  boletos: [
    new CnabBoleto({
      fields: {
        codigo_de_ocorrencia: '06', // string, obrigatório
        valor_pago: 102.5, // number
        juros_multa: 2.5, // number
        data_de_ocorrencia: new Date(2026, 5, 3), // Date
        seu_numero: 'NF1001', // string
        uso_da_empresa: 'PEDIDO-1001', // string
        nosso_numero: '12345' // string
      }
    })
  ]
})
```

Para usar o template:

- troque os valores de exemplo pelos do boleto;
- apague os campos que não vai informar;
- repita o `new CnabBoleto` para cada boleto do arquivo.

O template existe só para CNAB 400 de retorno, como a escrita. Para CNAB 240 ou remessa, `template()` lança `CnabWriteNotSupportedException`.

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
