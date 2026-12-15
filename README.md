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
  3. [Lendo arquivos](docs/guia/03-lendo-arquivos.md): o que a leitura devolve e como os valores chegam.
  4. [Campos extras](docs/guia/04-campos-extras.md): ler campos além dos lidos por padrão.
  5. [Escrevendo campos](docs/guia/05-escrevendo-campos.md): ler um dado que a lib não oferece.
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

## Campos de boleto

Os campos do boleto são de dois tipos:

- **Canônicos:** lidos por padrão em toda leitura. Verificar o catálogo em [`cnab-bank-schemas.ts`](src/cnab/bank/cnab-bank-schemas.ts).
- **Extras:** lidos só quando passados em `validate` e `read`, no parâmetro `extraFields`. A lib oferece constantes prontas com campos extras, e quem usa a lib também pode escrever os seus (veja os guias [Campos extras](docs/guia/04-campos-extras.md) e [Escrevendo campos](docs/guia/05-escrevendo-campos.md)).

Cada campo é identificado por uma chave (`fieldKey`), usada nos erros de validação e na leitura dos boletos.
