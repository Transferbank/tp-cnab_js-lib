# @fx55/cnab-lib-ts

Biblioteca TypeScript para validar e ler arquivos de remessa de boletos nos formatos CNAB 240 e CNAB 400.

Você entrega o arquivo, e a lib descobre o banco e o formato, confere cada linha e devolve os boletos com os campos já convertidos em texto, número e data.

## Por que esta lib nasceu

Quem trabalha com boletos de mais de um banco provavelmente já passou por isso: o arquivo de remessa chega, parece igual ao do mês anterior, mas veio de outro banco. O nome do pagador está em outra posição, os juros usam outro código, e aquele número que num banco quer dizer duplicata, no outro quer dizer nota promissória. Cada banco escreveu o próprio manual, e cada manual tem as suas exceções.

O resultado costuma ser o mesmo: um leitor diferente para cada banco, horas lendo PDFs para achar uma posição e erros que só aparecem quando o boleto já foi registrado com o valor errado.

A lib foi criada para tirar esse peso de quem integra. Ela conhece os manuais de cada banco e entrega qualquer arquivo do mesmo jeito: os mesmos campos, os mesmos tipos e os mesmos erros, seja qual for o banco de origem. Você lê um arquivo, e não um manual.

## Arquivos suportados

| Arquivo | Leitura e validação | Escrita |
| ------- | :-----------------: | :-----: |
| Remessa |         ✅          |   ❌    |
| Retorno | em desenvolvimento  |   ❌    |

## Bancos suportados

| Banco                   | CNAB 240 | CNAB 400 |
| ----------------------- | :------: | :------: |
| Banco do Brasil         |    ✅    |    ✅    |
| Bradesco                |    ✅    |    ✅    |
| Caixa Econômica Federal |    ✅    |    ✅    |
| Itaú                    |    ✅    |    ✅    |
| Santander               |    ✅    |    ✅    |
| Sicoob                  |    ✅    |    ✅    |
| Sicredi                 |    ✅    |    ✅    |

## Instalação

```bash
npm install @fx55/cnab-lib-ts
```

Requer Node.js 18 ou mais recente.

## Exemplo

```ts
import { openCnabFile } from '@fx55/cnab-lib-ts'

// file: um File, como o de um input de upload. No backend, use openCnabFileFromLines(lines)
const cnabFile = await openCnabFile(file)

cnabFile.bank // ex: 'bradesco'
cnabFile.format // ex: '240'

const result = cnabFile.validate()
if (!result.isValid) {
  console.log(result.errors)
}

for (const boleto of cnabFile.read().boletos) {
  boleto.fields.nome_do_sacado // ex: 'JOAO EXEMPLO SILVA'
  boleto.fields.valor_do_titulo // ex: 150.75
  boleto.fields.data_de_vencimento // ex: Date(2026-12-15)
}
```

`read()` também valida o arquivo e lança `CnabInvalidFileException` se ele tiver algum erro.

## Documentação

- [Conceitos](docs/conceitos.md): os termos usados pela lib, como registro, segmento, boleto, campo e sacado.
- Guia, para quem vai usar a lib:
  1. [Primeiros passos](docs/guia/01-primeiros-passos.md): abrir, validar e ler um arquivo.
  2. [Validando arquivos](docs/guia/02-validando-arquivos.md): erros de validação e exceções.
  3. [Campos extras](docs/guia/03-campos-extras.md): ler campos além dos lidos por padrão.
- [Referência dos campos](docs/referencia/campos/README.md): cada campo, com as regras por banco e formato.

Os manuais dos bancos, usados como fonte das regras, ficam em `src/cnab/bank/<banco>/cnab/<formato>/docs`.

## Objetivos e contribuições

Queremos que quem trabalha com arquivos de boleto consiga lê-los sem decifrar o manual de cada banco. Cada banco novo na lib é um manual a menos para decifrar.

Os próximos passos são:

- reconhecer mais bancos, em CNAB 240 e CNAB 400;
- ler e validar mais campos de boleto, seguindo o manual de cada banco;
- ler o arquivo de retorno, com o que aconteceu com cada boleto depois de enviado.

Sua ajuda é bem-vinda para chegar lá:

- **Peça um banco ou um campo:** abra uma [issue](https://github.com/Transferbank/tp-cnab_js-lib/issues) dizendo o banco, o formato e, se tiver, o manual do banco que descreve o campo.
- **Atualize um banco:** quando um banco que a lib já reconhece publica uma nova versão do manual, mudando posições, códigos ou regras, uma issue ou pull request com a versão nova é muito bem-vinda.
- **Implemente:** envie uma pull request. Cada regra deve seguir o manual do banco.
- **Mostre a fonte:** toda mudança de regra precisa de uma fonte. Inclua na pull request o manual de onde os dados foram tirados, em `src/cnab/bank/<banco>/cnab/<formato>/docs`, e diga na descrição a versão e a página de cada regra.
- **Proteja os dados:** nunca envie arquivos reais de remessa ou retorno, nem em issues, nem em testes. Eles têm nomes, documentos e contas de pagadores. Use dados fictícios.

## Licença

[MIT](LICENSE)

<!-- ======================================================================
README ANTIGO: tudo daqui para baixo é o conteúdo anterior, que será
removido aos poucos conforme for reescrito nos arquivos de docs/.
======================================================================= -->

---

> **Em migração:** o conteúdo abaixo é o README anterior. Ele sai daqui à medida que for reescrito nos arquivos de [`docs/`](docs).

# @fx55/cnab-lib-ts

Biblioteca TypeScript para leitura e validação de arquivos de remessa CNAB 240 e CNAB 400 (boletos bancários).

## Funcionalidades

- Detecção automática de banco, formato (CNAB 240 ou CNAB 400) e quantidade de boletos, a partir do próprio conteúdo do arquivo
- Validação do arquivo inteiro (tamanho e início de linha, campos de cada boleto)
- Leitura dos boletos, com os valores dos campos já convertidos (texto, número e data)
- Erros de validação tipados, com linha, campo e mensagem
- Suporte a 7 bancos, em CNAB 240 e CNAB 400

## Bancos suportados

| Banco                   | CNAB 240 | CNAB 400 |
| ----------------------- | :------: | :------: |
| Banco do Brasil         |    ✅    |    ✅    |
| Bradesco                |    ✅    |    ✅    |
| Caixa Econômica Federal |    ✅    |    ✅    |
| Itaú                    |    ✅    |    ✅    |
| Santander               |    ✅    |    ✅    |
| Sicoob                  |    ✅    |    ✅    |
| Sicredi                 |    ✅    |    ✅    |

- ✅ Suportado: o arquivo é validado e lido.
- ❌ Não reconhecido: bancos e formatos fora desta tabela. `openCnabFile` lança exceções para cada caso (veja [Exceções](#exceções)).

## Campos de boleto

Os campos do boleto são de dois tipos:

- **Canônicos:** lidos por padrão em toda leitura. Verificar o catálogo em [`cnab-bank-schemas.ts`](src/cnab/bank/cnab-bank-schemas.ts).
- **Extras:** lidos só quando passados em `validate` e `read`, no parâmetro `extraFields`. A lib oferece constantes prontas com campos extras, e quem usa a lib também pode escrever os seus (veja [Campos extras](#campos-extras)).

Cada campo é identificado por uma chave (`fieldKey`), usada nos erros de validação e na leitura dos boletos.

### Campos canônicos

| Chave                  | Descrição                                | Tipo     |
| ---------------------- | ---------------------------------------- | -------- |
| `nome_do_sacado`       | Nome do sacado                           | `string` |
| `documento_do_sacado`  | Documento (CPF/CNPJ) do sacado           | `string` |
| `data_de_vencimento`   | Data de vencimento                       | `Date`   |
| `valor_do_titulo`      | Valor do título, em reais                | `number` |
| `endereco_do_sacado`   | Endereço do sacado                       | `string` |
| `bairro_do_sacado`     | Bairro do sacado                         | `string` |
| `cep_do_sacado`        | CEP do sacado                            | `string` |
| `cidade_do_sacado`     | Cidade do sacado                         | `string` |
| `uf_do_sacado`         | UF do sacado                             | `string` |
| `nosso_numero`         | Número do boleto no banco                | `string` |
| `codigo_de_juros`      | Código de juros do banco                 | `string` |
| `juros`                | Valor ou taxa de juros                   | `number` |
| `codigo_de_multa`      | Código de multa do banco                 | `string` |
| `multa`                | Valor ou percentual de multa             | `number` |
| `codigo_de_desconto_1` | Código do primeiro desconto do banco     | `string` |
| `data_de_desconto_1`   | Data limite do primeiro desconto         | `Date`   |
| `valor_de_desconto_1`  | Valor ou percentual do primeiro desconto | `number` |
| `especie_do_titulo`    | Código da espécie do título              | `string` |

#### Campos por banco e formato

- ✅ obrigatório: vazio no arquivo é erro de validação
- ⚠️ opcional: pode vir vazio; nesse caso o valor é nulo e o campo não aparece em `fields`
- ❌ inexistente: o layout não tem o campo, e ele nunca aparece em `fields`
- 📌 valor fixo: o layout não tem o campo porque o banco sempre usa o mesmo valor; o campo não aparece em `fields`, e a função de tradução devolve esse valor

| Banco e formato     | Nome | Documento | Vencimento | Valor | Endereço | Bairro | CEP | Cidade | UF  | Nosso Número | Código de juros | Juros | Código de multa | Multa | Espécie |
| ------------------- | :--: | :-------: | :--------: | :---: | :------: | :----: | :-: | :----: | :-: | :----------: | :-------------: | :---: | :-------------: | :---: | :-----: |
| Banco do Brasil 240 |  ✅  |    ✅     |     ✅     |  ✅   |    ✅    |   ✅   | ✅  |   ✅   | ✅  |      ⚠️      |       ⚠️        |  ⚠️   |       ⚠️        |  ⚠️   |   ✅    |
| Banco do Brasil 400 |  ✅  |    ✅     |     ✅     |  ✅   |    ✅    |   ✅   | ✅  |   ✅   | ✅  |      ⚠️      |       📌        |  ⚠️   |       ⚠️        |  ⚠️   |   ✅    |
| Bradesco 240        |  ✅  |    ✅     |     ✅     |  ✅   |    ✅    |   ✅   | ✅  |   ✅   | ✅  |      ⚠️      |       ⚠️        |  ⚠️   |       ⚠️        |  ⚠️   |   ✅    |
| Bradesco 400        |  ✅  |    ✅     |     ✅     |  ✅   |    ✅    |   ❌   | ✅  |   ❌   | ❌  |      ⚠️      |       📌        |  ⚠️   |       ⚠️        |  ⚠️   |   ✅    |
| Caixa 240           |  ✅  |    ✅     |     ✅     |  ✅   |    ⚠️    |   ⚠️   | ⚠️  |   ⚠️   | ⚠️  |      ⚠️      |       ⚠️        |  ⚠️   |       ⚠️        |  ⚠️   |   ✅    |
| Caixa 400           |  ✅  |    ✅     |     ✅     |  ✅   |    ✅    |   ✅   | ✅  |   ✅   | ✅  |      ⚠️      |       ⚠️        |  ⚠️   |       📌        |  ⚠️   |   ✅    |
| Itaú 240            |  ✅  |    ✅     |     ✅     |  ✅   |    ✅    |   ✅   | ✅  |   ✅   | ✅  |      ⚠️      |       📌        |  ⚠️   |       ⚠️        |  ⚠️   |   ✅    |
| Itaú 400            |  ✅  |    ✅     |     ✅     |  ✅   |    ✅    |   ✅   | ✅  |   ✅   | ✅  |      ⚠️      |       📌        |  ⚠️   |       ⚠️        |  ⚠️   |   ✅    |
| Santander 240       |  ✅  |    ✅     |     ✅     |  ✅   |    ✅    |   ✅   | ✅  |   ✅   | ✅  |      ⚠️      |       ⚠️        |  ⚠️   |       ⚠️        |  ⚠️   |   ✅    |
| Santander 400       |  ✅  |    ✅     |     ✅     |  ✅   |    ✅    |   ✅   | ✅  |   ✅   | ✅  |      ⚠️      |       📌        |  ⚠️   |       ⚠️        |  ⚠️   |   ✅    |
| Sicoob 240          |  ✅  |    ✅     |     ✅     |  ✅   |    ✅    |   ✅   | ✅  |   ✅   | ✅  |      ⚠️      |       ⚠️        |  ⚠️   |       ⚠️        |  ⚠️   |   ✅    |
| Sicoob 400          |  ✅  |    ✅     |     ✅     |  ✅   |    ✅    |   ✅   | ✅  |   ✅   | ✅  |      ⚠️      |       📌        |  ⚠️   |       📌        |  ⚠️   |   ✅    |
| Sicredi 240         |  ✅  |    ✅     |     ✅     |  ✅   |    ✅    |   ❌   | ✅  |   ✅   | ✅  |      ⚠️      |       ⚠️        |  ⚠️   |       ⚠️        |  ⚠️   |   ✅    |
| Sicredi 400         |  ✅  |    ✅     |     ✅     |  ✅   |    ✅    |   ❌   | ✅  |   ❌   | ❌  |      ⚠️      |       ⚠️        |  ⚠️   |       ⚠️        |  ⚠️   |   ✅    |

#### Juros e multa

Os campos de juros e de multa são sempre lidos pelo sistema. Os juros crescem a cada dia de atraso; a multa é cobrada uma vez só. De acordo com os manuais, `codigo_de_juros` e `codigo_de_multa` definem como os valores em `juros` e `multa` devem ser lidos: em reais ou como percentual. Cada banco define seus próprios códigos. Utilize `getTipoDeJuros` e `getTipoDeMulta` para traduzir o código extraído do campo.

| Tipo de juros            | Significado de `juros`                               |
| ------------------------ | ---------------------------------------------------- |
| `VALOR_POR_DIA`          | valor em reais cobrado por dia corrido de atraso     |
| `VALOR_POR_DIA_UTIL`     | valor em reais cobrado por dia útil de atraso        |
| `TAXA_MENSAL`            | percentual cobrado ao mês, contando dias corridos    |
| `TAXA_MENSAL_DIAS_UTEIS` | percentual cobrado ao mês, contando só os dias úteis |
| `TAXA_DIARIA`            | percentual cobrado ao dia                            |
| `ISENTO`                 | o boleto não cobra juros                             |
| `OUTRO`                  | código sem um desses tipos como equivalente          |

| Tipo de multa | Significado de `multa`                      |
| ------------- | ------------------------------------------- |
| `VALOR_FIXO`  | valor em reais cobrado uma vez              |
| `PERCENTUAL`  | percentual sobre o valor do título          |
| `ISENTO`      | o boleto não cobra multa                    |
| `OUTRO`       | código sem um desses tipos como equivalente |

```ts
import { getTipoDeJuros, getTipoDeMulta } from '@fx55/cnab-lib-ts'

for (const boleto of cnabFile.read().boletos) {
  const codigoDeJuros = (boleto.fields.codigo_de_juros as string | undefined) ?? null
  const codigoDeMulta = (boleto.fields.codigo_de_multa as string | undefined) ?? null
  getTipoDeJuros(cnabFile.bank, cnabFile.format, codigoDeJuros) // ex: CnabTipoDeJuros.VALOR_POR_DIA
  getTipoDeMulta(cnabFile.bank, cnabFile.format, codigoDeMulta) // ex: CnabTipoDeMulta.PERCENTUAL
}
```

Um código que não está na tabela do banco é erro de validação. Quando o código é `null`, as funções devolvem `null`: o arquivo não informou o tipo, e quem decide é o banco, pelas regras do manual. A Caixa CNAB 400, por exemplo, cobra juros por dia quando há valor de juros e não cobra juros quando não há.

Em geral, o código `0` é tratado como código não informado. A exceção são os layouts onde o manual define `0` como "sem multa" ou "sem juros": neles, o campo traz `'0'` e a função devolve `ISENTO`. São eles:

- **Multa:** Bradesco CNAB 400, Caixa CNAB 240, Itaú CNAB 240 e 400, Sicoob CNAB 240
- **Juros:** Sicoob CNAB 240

A exceção são os layouts em que o tipo é fixo. Eles não têm o campo de código porque o banco sempre cobra do mesmo jeito; não é falta de suporte da lib. Nesses layouts, as funções devolvem o tipo fixo:

| Banco e formato     | Juros           | Multa        |
| ------------------- | --------------- | ------------ |
| Banco do Brasil 400 | `VALOR_POR_DIA` |              |
| Bradesco 400        | `VALOR_POR_DIA` |              |
| Caixa 400           |                 | `VALOR_FIXO` |
| Itaú 240            | `VALOR_POR_DIA` |              |
| Itaú 400            | `VALOR_POR_DIA` |              |
| Santander 400       | `VALOR_POR_DIA` |              |
| Sicoob 400          | `TAXA_MENSAL`   | `PERCENTUAL` |
| Sicredi 400         |                 | `PERCENTUAL` |

O Sicredi CNAB 400 tem o código de multa, mas o manual diz que o código vazio vale como percentual.

A data de início dos juros e da multa não faz parte da leitura padrão: para lê-la, passe `CNAB_DATA_DE_JUROS_FIELDS` e `CNAB_DATA_DE_MULTA_FIELDS` como campos extras.

```ts
import { CNAB_DATA_DE_JUROS_FIELDS, CNAB_DATA_DE_MULTA_FIELDS } from '@fx55/cnab-lib-ts'

const cnab = cnabFile.read([...CNAB_DATA_DE_JUROS_FIELDS, ...CNAB_DATA_DE_MULTA_FIELDS])
```

Quando a data vem vazia, o arquivo deixou para o banco decidir quando os juros começam e quando a multa passa a valer. Nos layouts sem campo de data, o banco cobra desde o primeiro dia de atraso.

| Banco e formato     | Com a data vazia, os juros começam     | Com a data vazia, a multa vale         |
| ------------------- | -------------------------------------- | -------------------------------------- |
| Banco do Brasil 240 | o manual não diz                       | o manual não diz                       |
| Banco do Brasil 400 | sem campo de data                      | o manual não diz                       |
| Bradesco 240        | após o vencimento                      | após o vencimento                      |
| Bradesco 400        | sem campo de data                      | sem campo de data                      |
| Caixa 240           | a partir do dia seguinte ao vencimento | após o vencimento                      |
| Caixa 400           | a partir do dia seguinte ao vencimento | após o vencimento                      |
| Itaú 240            | após o vencimento                      | o manual não diz                       |
| Itaú 400            | o manual não diz                       | o manual não diz                       |
| Santander 240       | o manual não diz                       | após o vencimento                      |
| Santander 400       | sem campo de data                      | após o vencimento                      |
| Sicoob 240          | a partir do dia seguinte ao vencimento | a partir do dia seguinte ao vencimento |
| Sicoob 400          | sem campo de data                      | sem campo de data                      |
| Sicredi 240         | a partir do dia seguinte ao vencimento | a partir do dia seguinte ao vencimento |
| Sicredi 400         | a partir do dia seguinte ao vencimento | a partir do dia seguinte ao vencimento |

Alguns manuais tratam a data inválida como não informada: nos juros, Itaú 240 e Sicredi 240 e 400; na multa, Santander 240 e Sicredi 240 e 400. Nesses layouts, o campo fica de fora do boleto e vale a regra da data vazia. Nos outros, a data inválida é erro de validação.

#### Descontos

O primeiro desconto do boleto é lido por padrão nos 14 layouts. Cada desconto vem em três campos, como estão no arquivo: o código, a data limite e o valor. Quem usa a lib decide como aplicar o desconto.

- **Primeiro desconto:** `codigo_de_desconto_1`, `data_de_desconto_1` e `valor_de_desconto_1`, lidos por padrão.
- **Segundo e terceiro descontos:** `codigo_de_desconto_2`, `data_de_desconto_2`, `valor_de_desconto_2` e os mesmos campos com `_3`, lidos quando `CNAB_DESCONTOS_2_E_3_FIELDS` é passado como campos extras.

Todos são opcionais: vazios ou zerados, não aparecem em `fields`.

```ts
import { CNAB_DESCONTOS_2_E_3_FIELDS, getTipoDeDesconto } from '@fx55/cnab-lib-ts'

for (const boleto of cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS).boletos) {
  const codigo = (boleto.fields.codigo_de_desconto_1 as string | undefined) ?? null
  getTipoDeDesconto(cnabFile.bank, cnabFile.format, codigo) // ex: CnabTipoDeDesconto.PERCENTUAL
}
```

O valor do desconto pode ser um valor em reais ou um percentual. Quem diz qual é o código: use `getTipoDeDesconto` para traduzi-lo.

| Tipo de desconto                         | Significado do valor do desconto                                                          |
| ---------------------------------------- | ----------------------------------------------------------------------------------------- |
| `VALOR_FIXO`                             | valor em reais, para pagamento até a data                                                 |
| `PERCENTUAL`                             | percentual sobre o valor do título, para pagamento até a data                             |
| `VALOR_POR_ANTECIPACAO_DIA_CORRIDO`      | valor em reais por dia corrido de antecipação                                             |
| `VALOR_POR_ANTECIPACAO_DIA_UTIL`         | valor em reais por dia útil de antecipação                                                |
| `VALOR_POR_ANTECIPACAO`                  | valor em reais por dia de antecipação, quando o manual não diz se o dia é corrido ou útil |
| `PERCENTUAL_POR_ANTECIPACAO_DIA_CORRIDO` | percentual por dia corrido de antecipação                                                 |
| `PERCENTUAL_POR_ANTECIPACAO_DIA_UTIL`    | percentual por dia útil de antecipação                                                    |
| `OUTRO`                                  | código sem um desses tipos como equivalente                                               |

Nos tipos por antecipação, o valor do desconto é o desconto por dia: quanto antes da data limite o boleto é pago, maior o desconto concedido.

Um código que não está na tabela do banco é erro de validação. O código `0` é tratado como não informado, porque os manuais o definem como "sem desconto" (no Santander 240, "isento"). Com o código vazio num layout que tem o campo, `getTipoDeDesconto` devolve `null`. Nos layouts sem campo de código, o banco só aceita desconto em valor até a data, e `getTipoDeDesconto` devolve `VALOR_FIXO`, mesmo que o boleto não tenha desconto. Confira `valor_de_desconto_1` para saber se há desconto.

| Banco e formato     | Código do desconto                             | Descontos 2 e 3                              |
| ------------------- | ---------------------------------------------- | -------------------------------------------- |
| Banco do Brasil 240 | `1`, `2` e `3`, nos três descontos             | segmento R, com código                       |
| Banco do Brasil 400 | `777777`, lido da data do primeiro desconto    | registro 5 com tipo de serviço `07`          |
| Bradesco 240        | `1` a `7`                                      | segmento R, com código                       |
| Bradesco 400        | o layout não tem código (`VALOR_FIXO`)         | registro 2                                   |
| Caixa 240           | `1` a `6`                                      | segmento R, com código                       |
| Caixa 400           | `1` a `6`                                      | o layout não tem                             |
| Itaú 240            | o layout não tem código (`VALOR_FIXO`)         | segmento R, sem código                       |
| Itaú 400            | `30`, lido da primeira ou da segunda instrução | não lidos (veja abaixo)                      |
| Santander 240       | `1` a `4`                                      | segmento R, com código                       |
| Santander 400       | o layout não tem código (`VALOR_FIXO`)         | só o desconto 2, no registro 1 (veja abaixo) |
| Sicoob 240          | `1` a `7`                                      | segmento R, com código                       |
| Sicoob 400          | o layout não tem código (`VALOR_FIXO`)         | o layout não tem                             |
| Sicredi 240         | `1`, `2`, `3` e `7`                            | segmento R, com código                       |
| Sicredi 400         | `A` (valor) e `B` (percentual)                 | registro 7                                   |

O código `7` do Bradesco 240, do Sicoob 240 e do Sicredi 240 pede ao banco o cancelamento do desconto. Ele é aceito, e `getTipoDeDesconto` devolve `OUTRO`.

O manual do Banco do Brasil 240 não diz se o código `3` conta dia corrido ou útil, e `getTipoDeDesconto` devolve `VALOR_POR_ANTECIPACAO`. No Banco do Brasil 240, o código dos descontos 2 e 3 precisa repetir o código do primeiro desconto: um código diferente, ou um código nos descontos 2 e 3 sem código no primeiro, é erro de validação.

O Banco do Brasil 400 e o Itaú 400 não têm campo de código: o desconto é em valor até a data, e `getTipoDeDesconto` devolve `VALOR_FIXO`. A exceção é o desconto por dia de antecipação, que cada manual marca de um jeito. Nesses casos, `codigo_de_desconto_1` traz a marca, e `getTipoDeDesconto` devolve `VALOR_POR_ANTECIPACAO`:

- **Banco do Brasil 400:** a data `777777` no lugar da data do primeiro desconto. `codigo_de_desconto_1` traz `'777777'`, `data_de_desconto_1` não aparece em `fields`, e `valor_de_desconto_1` traz o valor por dia.
- **Itaú 400:** a instrução `30` ("importância de desconto por dia") na primeira ou na segunda instrução. `codigo_de_desconto_1` traz `'30'`, e `valor_de_desconto_1` traz o valor por dia.

No Sicredi 400, o tipo do primeiro desconto (`A` valor, `B` percentual) costuma vir preenchido mesmo sem desconto: sem valor, o boleto não tem desconto. Os descontos 2 e 3 ficam no registro 7, sem código, e o manual não diz o tipo deles. Como o layout tem campo de código, o Sicredi 400 não tem tipo padrão: `getTipoDeDesconto` com o código vazio devolve `null`, e quem usa a lib decide se aplica aos descontos 2 e 3 o tipo do primeiro desconto.

Nos layouts sem campo de código (Banco do Brasil 400, Bradesco 400, Itaú 240 e Santander 400), os descontos 2 e 3 seguem a regra do primeiro desconto: `getTipoDeDesconto` com o código vazio devolve `VALOR_FIXO`. Dois layouts pedem atenção:

- **Santander 400:** só tem o desconto 2. A data fica nas posições 71–76, e o valor em 206–218, que o manual chama de "Valor do abatimento ou Valor do segundo desconto", sem dizer como distinguir um do outro. A lib lê esse valor como `valor_de_desconto_2` só quando a data do desconto 2 está preenchida. Sem a data, entende que é abatimento. Essa é uma interpretação da lib, não uma regra do manual.
- **Itaú 400:** os descontos 2 e 3 não são lidos. O Itaú só os aceita quando o beneficiário tem o indicador 19.0 ("Desconto no arquivo remessa", manual de 2017, item 5) cadastrado no banco. Nesse caso, eles ocupam as posições 354–391 do registro 1, no lugar do sacador/avalista e da data de mora. O indicador não aparece no arquivo, e o padrão do banco é um desconto só, então a lib não tem como saber qual dos dois conteúdos está nessas posições. Quem tem o indicador pode ler as posições com um campo extra próprio.

A lib não aplica as outras regras dos manuais sobre os descontos. Fica com quem usa a lib:

- **Data vazia:** na Caixa 240 e 400 e no Sicredi 240 e 400, o banco usa o vencimento como data limite.
- **Regras de preenchimento:** vários manuais pedem a data nos códigos `1` e `2`, a mesma unidade (valor ou percentual) nos três descontos e, na Caixa, uma faixa só e nenhuma data nos códigos `3` a `6`. No Banco do Brasil 240, o código `3` não aceita descontos 2 e 3. A lib não valida essas regras.
- **Comandos do Banco do Brasil 400:** as posições do primeiro desconto também guardam outros dados, conforme o comando. Por isso, o primeiro desconto só é lido nos comandos `01` (fora da modalidade Vendor `08VDR`), `31`, `33` e `34`.
- **Desconto por dia do Banco do Brasil 400:** com o código `777777`, o banco não aceita descontos 2 e 3.
- **Desconto por dia do Bradesco 400 e do Sicredi 400:** fica nas posições 83–92 e não é lido. No Sicredi 400, o manual diz que ele não é considerado quando o boleto tem os descontos 1, 2 ou 3.

#### Espécie do título

`especie_do_titulo` traz o código do tipo de documento cobrado: duplicata, nota promissória, boleto de proposta etc. No CNAB 240 fica no segmento P de todos os bancos; no CNAB 400, no registro de detalhe, com duas posições, menos no Sicredi, que usa uma letra. O mesmo código muda de significado entre bancos e até entre formatos do mesmo banco (no Banco do Brasil, `02` é duplicata mercantil no 240 e nota promissória no 400), por isso use `getEspecieDoTitulo` para traduzi-lo. O campo é obrigatório: vazio ou com um código que não está na tabela do banco, é erro de validação. O código "Outros" das tabelas (`99` na maioria dos bancos) é traduzido como `OUTRO`; um código fora da tabela devolve `null`.

```ts
import { getEspecieDoTitulo } from '@fx55/cnab-lib-ts'

for (const boleto of cnabFile.read().boletos) {
  const codigo = (boleto.fields.especie_do_titulo as string | undefined) ?? null
  getEspecieDoTitulo(cnabFile.bank, cnabFile.format, codigo) // ex: CnabEspecieDoTitulo.DUPLICATA_MERCANTIL
}
```

No Banco do Brasil, os boletos de espécie `31` (cartão de crédito) e `32` (boleto de proposta) não cobram juros nem multa e não concedem desconto: nesses boletos, os campos de juros, de multa e de desconto não são validados nem aparecem na leitura. Por isso, o tipo devolvido por `getTipoDeJuros`, `getTipoDeMulta` e `getTipoDeDesconto` não se aplica a eles, nem o tipo fixo de juros do Banco do Brasil 400 (`VALOR_POR_DIA`).

### Campos extras da lib

| Chave                  | Descrição                                                      | Tipo       | Constante                     |
| ---------------------- | -------------------------------------------------------------- | ---------- | ----------------------------- |
| `emails_do_sacado`     | E-mails do sacado                                              | `string[]` | `CNAB_EMAIL_FIELDS`           |
| `ddd_do_sacado`        | DDD do celular do sacado                                       | `string`   | `CNAB_TELEFONE_FIELDS`        |
| `celular_do_sacado`    | Número do celular do sacado                                    | `string`   | `CNAB_TELEFONE_FIELDS`        |
| `seu_numero`           | Número do documento cobrado, como a nota fiscal ou a duplicata | `string`   | `CNAB_SEU_NUMERO_FIELDS`      |
| `uso_da_empresa`       | Campo livre para a empresa identificar o boleto no seu sistema | `string`   | `CNAB_USO_DA_EMPRESA_FIELDS`  |
| `parcela`              | Número da parcela do boleto                                    | `number`   | `CNAB_PARCELA_FIELDS`         |
| `total_de_parcelas`    | Total de parcelas                                              | `number`   | `CNAB_PARCELA_FIELDS`         |
| `data_de_juros`        | Data de início dos juros                                       | `Date`     | `CNAB_DATA_DE_JUROS_FIELDS`   |
| `data_de_multa`        | Data de início da multa                                        | `Date`     | `CNAB_DATA_DE_MULTA_FIELDS`   |
| `codigo_de_desconto_2` | Código do segundo desconto do banco                            | `string`   | `CNAB_DESCONTOS_2_E_3_FIELDS` |
| `data_de_desconto_2`   | Data limite do segundo desconto                                | `Date`     | `CNAB_DESCONTOS_2_E_3_FIELDS` |
| `valor_de_desconto_2`  | Valor ou percentual do segundo desconto                        | `number`   | `CNAB_DESCONTOS_2_E_3_FIELDS` |
| `codigo_de_desconto_3` | Código do terceiro desconto do banco                           | `string`   | `CNAB_DESCONTOS_2_E_3_FIELDS` |
| `data_de_desconto_3`   | Data limite do terceiro desconto                               | `Date`     | `CNAB_DESCONTOS_2_E_3_FIELDS` |
| `valor_de_desconto_3`  | Valor ou percentual do terceiro desconto                       | `number`   | `CNAB_DESCONTOS_2_E_3_FIELDS` |

Os campos extras da lib são sempre **opcionais**: nos layouts sem eles, e quando vêm vazios, eles não aparecem em `fields`. Um campo preenchido com conteúdo inválido continua sendo erro de validação.

#### Campos de contato

Os campos de contato do pagador não fazem parte dos campos lidos por padrão. Para lê-los, passe as constantes como campos extras:

```ts
import { CNAB_EMAIL_FIELDS, CNAB_TELEFONE_FIELDS } from '@fx55/cnab-lib-ts'

const cnab = cnabFile.read([...CNAB_EMAIL_FIELDS, ...CNAB_TELEFONE_FIELDS])
```

- `CNAB_EMAIL_FIELDS`: e-mail do pagador;
- `CNAB_TELEFONE_FIELDS`: DDD e celular do pagador.

Cada constante traz o campo de cada layout que o tem, e cada arquivo lê só o do seu banco e formato:

| Banco           | Formato  | E-mail | DDD e celular |
| --------------- | :------: | :----: | :-----------: |
| Banco do Brasil | CNAB 240 |   ⚠️   |      ⚠️       |
| Banco do Brasil | CNAB 400 |   ⚠️   |      ❌       |
| Bradesco        | CNAB 240 |   ⚠️   |      ⚠️       |
| Caixa           | CNAB 240 |   ⚠️   |      ⚠️       |
| Caixa           | CNAB 400 |   ⚠️   |      ⚠️       |
| Itaú            | CNAB 400 |   ⚠️   |      ❌       |

#### Seu Número e Uso da Empresa

O Seu Número e o Uso da Empresa ligam o boleto ao sistema de quem o emitiu. Eles não fazem parte da leitura padrão: para lê-los, passe uma das constantes como campos extras.

```ts
import { CNAB_IDENTIFICATION_FIELDS } from '@fx55/cnab-lib-ts'

const cnab = cnabFile.read(CNAB_IDENTIFICATION_FIELDS)
```

- `CNAB_IDENTIFICATION_FIELDS`: Seu Número e Uso da Empresa;
- `CNAB_SEU_NUMERO_FIELDS`: só o Seu Número;
- `CNAB_USO_DA_EMPRESA_FIELDS`: só o Uso da Empresa.

Cada constante traz o campo de cada layout que o tem, e cada arquivo lê só o do seu banco e formato. Os valores vêm como estão no arquivo, sem validação de formato.

| Banco           | Formato  | Seu Número | Uso da Empresa | Parcela e total |
| --------------- | :------: | :--------: | :------------: | :-------------: |
| Banco do Brasil | CNAB 240 |     ⚠️     |       ⚠️       |       ⚠️        |
| Banco do Brasil | CNAB 400 |     ⚠️     |       ⚠️       |       ⚠️        |
| Bradesco        | CNAB 240 |     ⚠️     |       ⚠️       |       ⚠️        |
| Bradesco        | CNAB 400 |     ⚠️     |       ⚠️       |       ⚠️        |
| Caixa           | CNAB 240 |     ⚠️     |       ⚠️       |       ⚠️        |
| Caixa           | CNAB 400 |     ⚠️     |       ⚠️       |       ⚠️        |
| Itaú            | CNAB 240 |     ⚠️     |       ⚠️       |       ⚠️        |
| Itaú            | CNAB 400 |     ⚠️     |       ⚠️       |       ⚠️        |
| Santander       | CNAB 240 |     ⚠️     |       ⚠️       |       ⚠️        |
| Santander       | CNAB 400 |     ⚠️     |       ⚠️       |       ⚠️        |
| Sicoob          | CNAB 240 |     ⚠️     |       ⚠️       |       ⚠️        |
| Sicoob          | CNAB 400 |     ⚠️     |       ⚠️       |       ⚠️        |
| Sicredi         | CNAB 240 |     ⚠️     |       ⚠️       |       ⚠️        |
| Sicredi         | CNAB 400 |     ⚠️     |       ❌       |       ⚠️        |

O Seu Número e o Uso da Empresa são escritos por quem emite o boleto e não são únicos por boleto em todos os emissores. Para identificar um boleto, use o Nosso Número.

#### Parcela

Nenhum layout CNAB tem um campo de parcela comum a todos os bancos. Quem emite o boleto costuma escrever a parcela no fim do Uso da Empresa ou do Seu Número, separada do número do documento. Os campos `parcela` e `total_de_parcelas` procuram esse final nos dois campos, primeiro no Uso da Empresa e depois no Seu Número. Os dois são lidos do primeiro campo em que um formato é encontrado, para que a parcela de um campo nunca se misture com o total de outro.

```ts
import { CNAB_PARCELA_FIELDS } from '@fx55/cnab-lib-ts'

const cnab = cnabFile.read(CNAB_PARCELA_FIELDS)
```

Formatos reconhecidos:

| Formato no fim do campo | Exemplo        | `parcela` | `total_de_parcelas` |
| ----------------------- | -------------- | --------- | ------------------- |
| Espaço, `N/T`           | `12345 1/3`    | `1`       | `3`                 |
| Traço, `N/T`            | `123456-1/3`   | `1`       | `3`                 |
| Traço, `N`, espaço, `T` | `123456-2 5`   | `2`       | `5`                 |
| Traço, `N`              | `XX12345-01`   | `1`       | —                   |
| Ponto, `N`              | `12.345678.01` | `1`       | —                   |
| Barra, `N`              | `XX:123/2`     | `2`       | —                   |

Os dois campos vêm como número inteiro, sem zeros à esquerda. `total_de_parcelas` só aparece quando o formato encontrado traz o total. Quando nenhum formato é encontrado nos dois campos de origem, nenhum dos dois aparece em `fields`.

A parcela é uma interpretação do texto que quem emitiu o boleto escreveu, e não um dado do banco. Para identificar a parcela com segurança, guarde a relação entre o Nosso Número e a parcela no sistema que gera a remessa.

## Instalação

```bash
npm install @fx55/cnab-lib-ts
```

ou

```bash
yarn add @fx55/cnab-lib-ts
```

Requer Node.js 18+ (usa a Web File API, disponível globalmente a partir dessa versão).

## Como usar

### Abrindo um arquivo CNAB

A partir de um `File` (por exemplo, um input de upload no navegador):

```ts
import { openCnabFile } from '@fx55/cnab-lib-ts'

const cnabFile = await openCnabFile(file)
```

A partir das linhas já lidas (por exemplo, um arquivo lido no backend):

```ts
import { openCnabFileFromLines } from '@fx55/cnab-lib-ts'

const cnabFile = openCnabFileFromLines(lines) // string[]
```

Depois de aberto, o `CnabFile` já expõe o banco, o formato e a quantidade de boletos detectados:

```ts
cnabFile.bank // ex: 'bradesco'
cnabFile.format // ex: '240'
cnabFile.boletoCount // ex: 3
```


### Validando o arquivo inteiro

```ts
const result = cnabFile.validate()

result.isValid // true | false
result.errors // lista de erros encontrados (vazia se válido)
```

Por padrão a validação para no primeiro erro encontrado.
Passe `true` para feedback completo

```ts
const result = cnabFile.validate(true)
```

### Lendo os boletos

`read()` valida o arquivo e devolve um `Cnab` com a lista de boletos. Cada `CnabBoleto` traz em `fields` os valores dos campos preenchidos, indexados pela chave do campo:

```ts
const cnab = cnabFile.read()

for (const boleto of cnab.boletos) {
  boleto.fields.nome_do_sacado // ex: 'JOAO EXEMPLO SILVA'
  boleto.fields.valor_do_titulo // ex: 10000
  boleto.fields.data_de_vencimento // ex: Date(2026-12-15)
}
```

Campos opcionais vazios no arquivo (como o endereço na Caixa CNAB 240) não aparecem em `fields`.

### Campos extras

Para ler um campo que a lib não oferece, escreva uma classe de campo e passe-a em `validate` e `read`, no parâmetro `extraFields`. O campo é validado e lido como os demais, e o valor aparece em `fields` pela chave do campo.

Por padrão, um campo extra é aplicado a qualquer banco e formato. Como a posição de um dado costuma mudar de um banco para outro, e principalmente entre CNAB 240 e CNAB 400, o campo pode declarar `bank` e `format` para limitar onde é aplicado. Antes de validar e de ler, a lib descarta os campos extras que não são do banco e do formato do arquivo:

```ts
import { CnabBank, CnabField, CnabFieldType, CnabFormat, Cnab400LineTypeChecker, CnabValidationResult } from '@fx55/cnab-lib-ts'

class DataDeEmissaoBoletoField extends CnabField<string> {
  static readonly fieldType = CnabFieldType.BOLETO
  static readonly bank = CnabBank.ITAU
  static readonly format = CnabFormat.CNAB400
  readonly fieldKey = 'data_de_emissao'
  readonly range: [number, number] = [151, 156]

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isDetalhe(this.rawLine)
  }

  protected performValidation(): CnabValidationResult {
    return { isValid: true, errors: [] }
  }

  protected parseValue(rawValue: string): string {
    return rawValue
  }
}

const cnab = cnabFile.read([DataDeEmissaoBoletoField])
```

Assim, uma mesma lista com campos de vários bancos pode ser passada para qualquer arquivo: em um Itaú CNAB 400, o campo acima é lido; em um Bradesco ou em um Itaú CNAB 240, ele é ignorado. Sem `bank` e `format`, o campo vale para todos os bancos e formatos. `bank` e `format` só têm efeito em campos extras: os campos do catálogo já são separados por banco e formato em [`cnab-bank-schemas.ts`](src/cnab/bank/cnab-bank-schemas.ts).

#### Campos que dependem de outras linhas do boleto

Um campo que precisa de outro campo do mesmo boleto, em qualquer linha, sobrescreve os métodos abaixo. A lib chama os dois em todo campo, com todas as linhas do boleto:

- `validateInGroup(lines, lineResult)`: recebe as linhas do boleto e o resultado de `validate()` na linha do campo, e devolve o resultado final. Por padrão, devolve `lineResult`.
- `readInGroup(lines)`: recebe as linhas do boleto e devolve o valor que aparece em `fields`. Por padrão, devolve o valor da linha. Devolver `null` tira o campo da leitura.

Dentro desses métodos, `readFieldInGroup(lines, OutroCampo)` devolve o valor de `OutroCampo` na primeira linha do boleto aceita pelo `shouldValidate` dele, ou `null` se nenhuma linha tiver o campo ou se o valor estiver em formato inválido. As linhas chegam como `CnabNumberedLine`, com `lineNumber` e `rawLine`:

```ts
import { CnabField, CnabNumberedLine, CnabValidationResult } from '@fx55/cnab-lib-ts'

class DescontoBoletoField extends CnabField<number> {
  validateInGroup(lines: CnabNumberedLine[], lineResult: CnabValidationResult): CnabValidationResult {
    const dataDeEmissao = this.readFieldInGroup(lines, DataDeEmissaoBoletoField)
    return dataDeEmissao == null ? { isValid: true, errors: [] } : lineResult
  }

  readInGroup(lines: CnabNumberedLine[]): number | null {
    const dataDeEmissao = this.readFieldInGroup(lines, DataDeEmissaoBoletoField)
    return dataDeEmissao == null ? null : this.value
  }

  // fieldType, fieldKey, range, shouldValidate, parseValue e performValidation como em qualquer campo
}
```

No exemplo, o desconto só é validado e lido quando o boleto tem data de emissão.

### Tratando erros de validação

Todo erro implementa `CnabValidationError`, com `errorType` (`'line'` ou `'field'`), `lineNumber` (começando em 0) e `message`. Erros de campo (`CnabFieldValidationError`) também trazem `fieldKey`, `fieldLabel` (ex: `'Nome do sacado'`) e `range`.

```ts
import { CnabFieldValidationError } from '@fx55/cnab-lib-ts'

for (const error of result.errors) {
  if (error instanceof CnabFieldValidationError) {
    console.log(error.fieldKey, error.fieldLabel, error.message)
  }
}
```

### Exceções

Problemas que impedem o processamento do arquivo lançam exceções que estendem `CnabException`:

| Exceção                               | Quando                                            |
| ------------------------------------- | ------------------------------------------------- |
| `CnabMinimumLinesNotReachedException` | O arquivo tem menos de 3 linhas                   |
| `CnabFormatNotRecognizedException`    | A primeira linha não tem 240 nem 400 caracteres   |
| `CnabBankCodeNotFoundException`       | O código do banco no header não é reconhecido     |
| `CnabBankSchemaNotFoundException`     | O banco não tem suporte para o formato do arquivo |
| `CnabInvalidFileException`            | `read()` em um arquivo que não passa na validação |
