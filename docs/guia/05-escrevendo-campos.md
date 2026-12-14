# Escrevendo campos

A lib não lê todos os dados que um arquivo traz. Se o que você precisa não está nos campos lidos por padrão nem nas listas do guia [Campos extras](04-campos-extras.md), você pode escrever o próprio campo.

Para isso, tenha em mãos o manual do banco: é ele que descreve o [layout](../conceitos.md#formato-e-layout), com a linha e as posições de cada dado.

Como exemplo, vamos escrever, parte por parte, um campo para o valor do abatimento no Banco do Brasil CNAB 400.

O **abatimento** é uma redução no valor do título, que a empresa concede ao [sacado](../conceitos.md#sacado). Diferente dos [descontos](../conceitos.md#descontos), ele não tem data limite.

No manual do Banco do Brasil, o valor do abatimento fica nas posições 206 a 218 do [registro](../conceitos.md#registro-e-segmento) 7, que é o registro do boleto, com 2 [casas decimais](03-lendo-arquivos.md#números-com-casas-decimais).

## Criando a classe

Um campo é uma classe que estende `CnabField`:

```ts
import { CnabField } from '@fx55/cnab-lib-ts'

class ValorDoAbatimentoBoletoField extends CnabField<number> {
}
```

O tipo entre `< >` é o tipo do valor que o campo entrega em `fields`. O abatimento é um valor em reais, então o tipo é `number`.

Pode ser qualquer tipo. Os campos da lib usam:

- `string` para texto e para [números que são texto](03-lendo-arquivos.md#números-que-são-texto), como o CEP;
- `number` para valores, como o valor do título;
- `Date` para datas, como o vencimento;
- `string[]` para listas, como os e-mails do sacado.

Ao estender `CnabField`, a classe recebe o que precisa para ler a linha. Os métodos das próximas seções usam:

| Herdado de `CnabField` | O que é                                                                                    |
| ---------------------- | ------------------------------------------------------------------------------------------ |
| `this.rawLine`         | o texto inteiro da linha que está sendo lida                                               |
| `this.lineNumber`      | a posição dessa linha no arquivo, a partir de 0                                            |
| `this.value`           | o valor do campo, já convertido por `parseValue()`, ou `null` se o campo veio vazio        |
| `this.extractRange()`  | o texto de outras posições da mesma linha, como `this.extractRange([127, 139])`            |

## Descrevendo o campo

As propriedades dizem o que é o campo e onde ele fica:

```ts
class ValorDoAbatimentoBoletoField extends CnabField<number> {
  static readonly fieldType = CnabFieldType.BOLETO
  static readonly bank = CnabBank.BANCODOBRASIL
  static readonly format = CnabFormat.CNAB400
  readonly fieldKey = 'valor_do_abatimento'
  readonly range: [number, number] = [206, 218]
}
```

### `fieldType`

Diz a que parte do arquivo o campo pertence:

| Valor                   | Parte do arquivo                                                        |
| ----------------------- | ----------------------------------------------------------------------- |
| `CnabFieldType.BOLETO`  | as linhas dos boletos                                                   |
| `CnabFieldType.HEADER`  | o [cabeçalho](../conceitos.md#cabeçalho-e-fechamento), a primeira linha |
| `CnabFieldType.TRAILER` | o [fechamento](../conceitos.md#cabeçalho-e-fechamento), a última linha  |

Por enquanto, a leitura só devolve os dados dos boletos. Um campo do cabeçalho ou do fechamento é validado, e pode recusar o arquivo, mas o valor dele não aparece em nenhum `fields`. Ou seja, hoje só é possível ler dados que estão nas linhas dos boletos.

### `bank` e `format`

Dizem em quais arquivos o campo vale: aqui, só nos do Banco do Brasil em CNAB 400. Nos outros arquivos, a lib ignora o campo. Assim, uma mesma lista pode ter campos de vários bancos e ser passada para qualquer arquivo.

Sem `bank` e `format`, o campo vale para todos os arquivos. Só deixe os dois de fora se o dado estiver na mesma posição em todos os bancos e formatos, o que é raro.

### `fieldKey`

É a [chave](../conceitos.md#campo-e-chave) do campo: o nome com que o valor aparece em `fields` e nos erros de validação.

Use uma chave que a lib ainda não tenha. Se ela já existir, o valor do seu campo substitui o da lib em `fields` sempre que vier preenchido. Quando ele vier vazio, fica o valor da lib.

### `range`

São a primeira e a última posição do campo na linha, como no manual: contadas a partir de 1, com as duas pontas incluídas. As posições 206 a 218 dão 13 caracteres.

## Implementando os métodos

Os métodos dizem como achar, converter e conferir o valor.

### `shouldValidate()`: em quais linhas o campo está

Recebe cada linha do arquivo, em `this.rawLine`, e devolve `true` nas linhas que têm o campo:

```ts
shouldValidate(): boolean {
  return Cnab400LineTypeChecker.isDetalhe(this.rawLine, '7')
}
```

A lib traz funções que reconhecem cada tipo de linha, os [registros e segmentos](../conceitos.md#registro-e-segmento):

| Formato  | Linha                  | Função                                            |
| -------- | ---------------------- | ------------------------------------------------- |
| CNAB 240 | segmento P             | `Cnab240LineTypeChecker.isSegmentoP(rawLine)`     |
| CNAB 240 | segmento Q             | `Cnab240LineTypeChecker.isSegmentoQ(rawLine)`     |
| CNAB 240 | segmento R             | `Cnab240LineTypeChecker.isSegmentoR(rawLine)`     |
| CNAB 240 | segmento S             | `Cnab240LineTypeChecker.isSegmentoS(rawLine)`     |
| CNAB 240 | segmento Y             | `Cnab240LineTypeChecker.isSegmentoY(rawLine)`     |
| CNAB 400 | registro do boleto     | `Cnab400LineTypeChecker.isDetalhe(rawLine)`       |
| CNAB 400 | registro de outro tipo | `Cnab400LineTypeChecker.isRegistro(rawLine, '2')` |

O segmento Y pode aparecer mais de uma vez no mesmo boleto, e cada um traz um código que diz o que ele contém. Para reconhecer só um deles, passe o código como segundo parâmetro: `isSegmentoY(rawLine, '03')` reconhece só o segmento Y de código `03`. O segmento S funciona do mesmo jeito.

Quais códigos existem e o que cada segmento traz muda de banco para banco. Consulte o manual do banco, que fica no repositório da lib, em `src/cnab/bank/<banco>/cnab/cnab240/docs`.

No CNAB 400, o registro do boleto costuma ser o `1`. No Banco do Brasil é o `7`, e por isso o exemplo passa `'7'` a `isDetalhe`.

### `parseValue()`: como o texto vira o valor

Recebe o texto das posições do campo, já sem os espaços das pontas, e devolve o valor no tipo da classe:

```ts
protected parseValue(rawValue: string): number {
  if (!/^\d+$/.test(rawValue)) {
    throw new CnabFieldInvalidNumberError(this.fieldKey, rawValue)
  }
  return Number(rawValue) / 100
}
```

O abatimento tem 2 casas decimais, então o exemplo divide por 100: `0000000001000` vira `10`. Antes, ele confere se o texto só tem dígitos. Se não tiver, lança `CnabFieldInvalidNumberError`, e a lib transforma a exceção num erro de validação.

Espaços e zeros chegam de forma diferente:

| Posições do campo    | `parseValue()` | Valor do campo |
| -------------------- | -------------- | -------------- |
| `'             '`    | não é chamado  | `null`         |
| `'0000000000000'`    | é chamado      | `0`            |

Só espaços é um campo [vazio](../conceitos.md#preenchimento-e-campo-vazio). Só zeros, não: o abatimento chega como `0`.

### `performValidation()`: se o valor é aceito

Devolve o resultado da validação do campo. Este campo aceita qualquer número:

```ts
protected performValidation(): CnabValidationResult {
  return { isValid: true, errors: [] }
}
```

Para recusar um valor, veja [Recusando valores](#recusando-valores).

## O campo completo

```ts
import {
  Cnab400LineTypeChecker,
  CnabBank,
  CnabField,
  CnabFieldInvalidNumberError,
  CnabFieldType,
  CnabFormat,
  CnabValidationResult
} from '@fx55/cnab-lib-ts'

class ValorDoAbatimentoBoletoField extends CnabField<number> {
  static readonly fieldType = CnabFieldType.BOLETO
  static readonly bank = CnabBank.BANCODOBRASIL
  static readonly format = CnabFormat.CNAB400
  readonly fieldKey = 'valor_do_abatimento'
  readonly range: [number, number] = [206, 218]

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isDetalhe(this.rawLine, '7')
  }

  protected parseValue(rawValue: string): number {
    if (!/^\d+$/.test(rawValue)) {
      throw new CnabFieldInvalidNumberError(this.fieldKey, rawValue)
    }
    return Number(rawValue) / 100
  }

  protected performValidation(): CnabValidationResult {
    return { isValid: true, errors: [] }
  }
}
```

Para ler o campo, passe a classe numa lista, como qualquer [campo extra](04-campos-extras.md):

```ts
const cnab = cnabFile.read([ValorDoAbatimentoBoletoField])

cnab.boletos[0].fields.valor_do_abatimento // ex: 10
```

## Conferindo o campo

Depois de escrever o campo, confira se ele lê o valor certo. Para isso, use um arquivo de teste, com dados fictícios, em que você saiba qual é o abatimento de um boleto. Valide e leia o arquivo com o campo:

```ts
const result = cnabFile.validate(true, [ValorDoAbatimentoBoletoField])
console.log(result.errors)

const cnab = cnabFile.read([ValorDoAbatimentoBoletoField])
console.log(cnab.boletos[0].fields.valor_do_abatimento)
```

Confira se:

- `result.errors` não traz erros do campo;
- o valor lido é o que está no arquivo, com as casas decimais no lugar certo;
- num arquivo de outro banco ou formato, `valor_do_abatimento` não aparece.

Se o valor vier diferente do esperado, revise o `range`. Uma posição errada faz o campo ler parte do campo vizinho.

## Recusando valores

Um campo pode recusar o arquivo de dois jeitos.

**O texto não pode ser convertido.** Em `parseValue()`, lance `CnabFieldInvalidNumberError` ou `CnabFieldInvalidDateError`, como no exemplo do abatimento. A lib transforma a exceção num erro de validação:

```
Campo valor_do_abatimento com formato inválido: ABC
```

**O valor foi lido, mas não é aceito.** Em `performValidation()`, devolva `isValid: false` e o erro. Esta versão torna o abatimento [obrigatório](../conceitos.md#campo-opcional-e-campo-obrigatório) e recusa o campo quando ele vem [vazio](../conceitos.md#preenchimento-e-campo-vazio):

```ts
import { CnabGenericFieldError } from '@fx55/cnab-lib-ts'

protected performValidation(): CnabValidationResult {
  if (this.value != null) {
    return { isValid: true, errors: [] }
  }

  return {
    isValid: false,
    errors: [
      new CnabGenericFieldError({
        message: 'Valor do abatimento não informado',
        lineNumber: this.lineNumber,
        fieldKey: this.fieldKey,
        range: this.range
      })
    ]
  }
}
```

A mensagem é a que você escrever. O erro leva também a linha e as posições do campo, como os erros da lib (veja [Erros de campo](02-validando-arquivos.md#erros-de-campo)).

A regra pode comparar o valor com outras posições da mesma linha, lidas com `this.extractRange()`.

### Aceitar o vazio sem mudar a classe

Com a versão acima, um arquivo em que as posições 206 a 218 vêm só com espaços é recusado. Para aceitar esse caso numa leitura, sem mudar a classe, use `optional`. O campo passa a ser [opcional](../conceitos.md#campo-opcional-e-campo-obrigatório):

- **Posições do abatimento só com espaços:**
  - `this.value` é `null`;
  - `performValidation()` não é chamado, e o arquivo não é recusado;
  - `valor_do_abatimento` não aparece em `fields`.
- **Posições do abatimento preenchidas:**
  - `this.value` é o valor convertido por `parseValue()`;
  - `performValidation()` é chamado normalmente;
  - `valor_do_abatimento` aparece em `fields`.

```ts
import { optional } from '@fx55/cnab-lib-ts'

const cnab = cnabFile.read([optional(ValorDoAbatimentoBoletoField)])
```

## Campos que dependem de outro campo

Às vezes, um campo só vale conforme outro dado do mesmo boleto. No Banco do Brasil, por exemplo, os boletos de [espécie](../conceitos.md#espécie-do-título) `31` e `32` não aceitam abatimento, e o manual diz para não validar o que vier no campo. Para isso, o campo precisa olhar o boleto inteiro, e não só a própria linha.

### As linhas do boleto

Um [boleto](../conceitos.md#boleto) ocupa mais de uma linha do arquivo. A lib entrega essas linhas num parâmetro `lines`, uma lista de `CnabNumberedLine`. Cada item tem:

| Propriedade  | O que é                                                                                                  |
| ------------ | -------------------------------------------------------------------------------------------------------- |
| `lineNumber` | a posição da linha no arquivo, a partir de 0, como nos [erros](02-validando-arquivos.md#número-da-linha) |
| `rawLine`    | o texto inteiro da linha                                                                                 |

No Banco do Brasil CNAB 400, por exemplo, `lines` de um boleto pode ter o registro 7 e o registro 5, que traz informações complementares:

```ts
[
  { lineNumber: 1, rawLine: '7...' },
  { lineNumber: 2, rawLine: '5...' }
]
```

### Os métodos

Três métodos usam essas linhas:

| Método                                | O que faz                                                                                                                          |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `validateInGroup(lines, lineResult)`  | decide o resultado final da validação; `lineResult` é o resultado na linha do campo, já com `parseValue()` e `performValidation()` |
| `readInGroup(lines)`                  | decide o valor que aparece em `fields`; com `null`, o campo não aparece                                                            |
| `readFieldInGroup(lines, OutroCampo)` | lê outro campo do mesmo boleto, esteja na linha que estiver                                                                        |

Os dois primeiros já existem em `CnabField`: por padrão, devolvem o resultado e o valor da própria linha. Você só os escreve quando quer mudar isso. O terceiro é um auxiliar, para usar dentro deles.

`readFieldInGroup()` devolve `null` quando o outro campo não existe no boleto, vem vazio ou tem um valor que não pode ser convertido.

### O exemplo completo

Primeiro, um campo para a espécie, escrito como o do abatimento. No manual, ela fica nas posições 148 a 149 do registro 7:

```ts
class EspecieBoletoField extends CnabField<string> {
  static readonly fieldType = CnabFieldType.BOLETO
  readonly fieldKey = 'especie'
  readonly range: [number, number] = [148, 149]

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isDetalhe(this.rawLine, '7')
  }

  protected parseValue(rawValue: string): string {
    return rawValue
  }

  protected performValidation(): CnabValidationResult {
    return { isValid: true, errors: [] }
  }
}
```

Depois, o abatimento passa a consultar a espécie:

```ts
import { CnabNumberedLine } from '@fx55/cnab-lib-ts'

class AbatimentoPorEspecieBoletoField extends ValorDoAbatimentoBoletoField {
  validateInGroup(lines: CnabNumberedLine[], lineResult: CnabValidationResult): CnabValidationResult {
    return this.acceptsAbatimento(lines) ? lineResult : { isValid: true, errors: [] }
  }

  readInGroup(lines: CnabNumberedLine[]): number | null {
    return this.acceptsAbatimento(lines) ? this.value : null
  }

  private acceptsAbatimento(lines: CnabNumberedLine[]): boolean {
    const especie = this.readFieldInGroup(lines, EspecieBoletoField)
    return especie != '31' && especie != '32'
  }
}
```

Nos boletos de espécie `31` e `32`:

- `validateInGroup()` devolve um resultado válido, e o que vier no abatimento não recusa o arquivo;
- `readInGroup()` devolve `null`, e `valor_do_abatimento` não aparece em `fields`.

Nos outros boletos, os dois devolvem o que a própria linha já tinha decidido.

`EspecieBoletoField` não declara `bank` nem `format` porque só é usado dentro do abatimento, por `readFieldInGroup()`. Quem decide em quais arquivos a regra vale é o abatimento, que declara o Banco do Brasil e o CNAB 400. Sozinho, sem esses dois, o campo valeria para todos os arquivos e leria as posições 148 e 149 de outros bancos. Para ler a espécie em `fields`, declare `bank` e `format` nele também.

Para ler o abatimento, passe só ele a `read()`:

```ts
const cnab = cnabFile.read([AbatimentoPorEspecieBoletoField])
```

