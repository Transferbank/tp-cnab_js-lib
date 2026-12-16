# Lendo arquivos

Este guia mostra o que a leitura devolve, como os valores chegam, quando um campo não aparece e como interpretar os valores que dependem de um código. Para o uso básico de `read()`, veja [Primeiros passos](01-primeiros-passos.md).

## O que `read()` devolve

`read()` devolve um `Cnab`. Nele, `boletos` é uma lista de `CnabBoleto`, e os valores dos campos de cada um ficam acessíveis em `fields`. Os boletos vêm na mesma ordem do arquivo:

```ts
const cnab = cnabFile.read()

console.log(cnab.boletos[0].fields)
```

```
{
  nome_do_sacado: 'JOAO EXEMPLO SILVA',
  documento_do_sacado: '01234567890',
  cep_do_sacado: '01310100',
  valor_do_titulo: 150.75,
  especie_do_titulo: '01',
  ...
}
```

Cada item de `fields` é um [campo](../conceitos.md#campo) do boleto, e o valor já vem convertido: texto, número ou data. As seções abaixo explicam cada tipo e quando um campo não aparece.

O `Cnab` também traz `header` e `trailer`, com os dados do [cabeçalho e do fechamento](../conceitos.md#cabeçalho-e-fechamento) do arquivo. A lib não lê nenhum campo deles por padrão: eles só trazem os [campos que você escrever](05-escrevendo-campos.md#fieldtype).

## Como um boleto é montado

Um [boleto](../conceitos.md#boleto) ocupa mais de uma linha do arquivo. A lib junta essas linhas e coloca os campos de todas elas no mesmo `fields`. Não é preciso saber em que linha cada campo estava: `nome_do_sacado` e `valor_do_titulo` vêm de linhas diferentes e ficam lado a lado.

## Como os valores chegam

### Texto

O texto chega sem os espaços que [completam o campo](../conceitos.md#preenchimento-e-campo-vazio). O resto não muda: os espaços entre as palavras, as letras e os acentos ficam como estão no arquivo.

| No arquivo                                   | Em `fields`            |
| -------------------------------------------- | ---------------------- |
| `'JOAO EXEMPLO SILVA                      '` | `'JOAO EXEMPLO SILVA'` |

### Números que são texto

Alguns campos são escritos só com dígitos, mas não são quantidades: são identificadores, como um CEP, um CPF ou o [nosso número](../conceitos.md#nosso-número-seu-número-e-uso-da-empresa) do boleto, ou [códigos](../conceitos.md#código-e-significado), como a [espécie do título](../conceitos.md#espécie-do-título) (`'01'`, `'02'`). Ninguém soma ou compara esses valores como números, e um zero à esquerda faz parte do valor: o CEP `01310100` não é o mesmo que `1310100`. Por isso, a lib entrega esses campos como texto.

Os zeros à esquerda continuam no valor lido:

```ts
boleto.fields.cep_do_sacado // ex: '01310100'
```

No documento do sacado, a lib tira só os zeros que preenchem o campo: o CPF chega com 11 dígitos e o CNPJ com 14, com os zeros que fazem parte do número. No CNAB 240, por exemplo, o campo tem 15 posições:

| Documento | No arquivo        | Em `fields`        |
| --------- | ----------------- | ------------------ |
| CPF       | `000001234567890` | `'01234567890'`    |
| CNPJ      | `001234567000195` | `'01234567000195'` |

### Números com casas decimais

O arquivo grava os números sem vírgula, com as casas decimais implícitas. A lib põe a vírgula conforme o número de casas do campo:

| Campo                              | No arquivo        | Casas | Em `fields` |
| ---------------------------------- | ----------------- | :---: | ----------- |
| valor do título, no CNAB 240       | `000000000015075` |   2   | `150.75`    |
| juros do Sicoob, no CNAB 400       | `012500`          |   4   | `1.25`      |

A maioria dos números tem 2 casas. A [referência dos campos](../referencia/campos/README.md) diz quantas casas tem cada um.

O número diz só o valor, não a unidade. O valor do título é sempre em reais, mas juros, multa e descontos podem ser em reais ou em percentual, conforme um código do boleto. Veja [Valores que dependem de um código](#valores-que-dependem-de-um-código).

### Datas

As datas chegam como `Date`, à meia-noite no fuso local:

| Formato  | No arquivo | Em `fields`  |
| -------- | ---------- | ------------ |
| CNAB 240 | `15122026` | `15/12/2026` |
| CNAB 400 | `151226`   | `15/12/2026` |

No CNAB 400, o ano tem só dois dígitos. Anos de `50` a `99` viram 1950 a 1999, e de `00` a `49` viram 2000 a 2049.

Uma data impossível, como 31/02, nunca vira outra data. Conforme o campo e o banco, ela é um erro de validação ou é tratada como não informada.

## Quando um campo não aparece em `fields`

Um campo fora de `fields` não quer dizer zero. Quer dizer que o valor não veio ou não se aplica ao boleto. Isso acontece quando:

- o campo veio [vazio](../conceitos.md#preenchimento-e-campo-vazio) no arquivo;
- o campo veio só com zeros, nas datas e nos valores de juros, multa e descontos;
- a data é inválida, num campo em que o manual do banco manda tratá-la como não informada;
- o [layout](../conceitos.md#formato-e-layout) do banco não tem o campo, como `codigo_de_desconto_1` no Itaú CNAB 240;
- uma regra do boleto inteiro diz que o campo não vale, como os juros, a multa e os descontos dos boletos de [espécie](../conceitos.md#espécie-do-título) `31` (cartão de crédito) e `32` (proposta) do Banco do Brasil.

## Valores que dependem de um código

O valor de alguns campos depende de um [código](../conceitos.md#código-e-significado) que vem no próprio boleto: o mesmo número pode ser um valor em reais ou um percentual, conforme esse código.

Para saber o que o código quer dizer, a lib traz uma função por campo. Cada função recebe o banco, o formato e o código lido, e devolve o tipo do valor:

```ts
import { getTipoDeJuros } from '@fx55/cnab-lib-ts'

const codigoDeJuros = boleto.fields.codigo_de_juros as string | undefined
const tipoDeJuros = getTipoDeJuros(cnabFile.bank, cnabFile.format, codigoDeJuros ?? null)
```

| Arquivo          | `codigo_de_juros` | `tipoDeJuros`                    |
| ---------------- | ----------------- | -------------------------------- |
| Bradesco 240     | `'1'`             | `CnabTipoDeJuros.VALOR_POR_DIA`  |
| Bradesco 240     | `'2'`             | `CnabTipoDeJuros.TAXA_MENSAL`    |
| Itaú 240         | não aparece       | `CnabTipoDeJuros.VALOR_POR_DIA`  |

O layout do Itaú não tem código de juros, e os juros são sempre um valor por dia. Por isso o exemplo passa `null` quando o campo não aparece: a função devolve o tipo fixo do layout.

As regras de cada campo estão na referência:

- [Juros](../referencia/campos/remessa/juros/codigo.md#tipo-de-juros): `getTipoDeJuros`
- [Multa](../referencia/campos/remessa/multa/codigo.md#tipo-de-multa): `getTipoDeMulta`
- [Descontos](../referencia/campos/remessa/descontos/README.md): `getTipoDeDesconto`

## Lendo campos extras

Para ler campos além dos [lidos por padrão](../conceitos.md#campo-lido-por-padrão-e-campo-extra), passe a lista de campos a `read()`. Veja o guia [Campos extras](04-campos-extras.md).
