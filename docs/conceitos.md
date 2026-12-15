# Conceitos

## Remessa e retorno

Arquivo de **remessa** é o que a empresa que emite os boletos envia ao banco: os boletos a registrar e as instruções sobre eles, como conceder um desconto ou mudar o vencimento. Arquivo de **retorno** é o que o banco devolve depois: o que aconteceu com cada boleto, como registro aceito ou recusado, pagamento e baixa.

Por enquanto, a lib lê e valida arquivos de remessa. A leitura do retorno está em desenvolvimento.

## Formato e layout

Os arquivos seguem um de dois formatos, que diferem na idade, no padrão e na organização:

- **CNAB 400:** o mais antigo. Cada linha tem 400 caracteres, e não há um padrão comum: cada banco define o próprio layout. O arquivo tem um cabeçalho, as linhas dos boletos e um fechamento.
- **CNAB 240:** o mais novo, criado pela FEBRABAN como padrão para todos os bancos. Cada linha tem 240 caracteres, e o arquivo é organizado em lotes, com os boletos divididos em segmentos. Os bancos seguem o padrão, mas cada um tem as suas variações.

A lib descobre o formato pelo tamanho da primeira linha.

O **layout** é o desenho das linhas de um banco num formato: quais campos existem, em que linha e em que posições. Ele está no manual que cada banco publica para cada formato. A lib lê 14 layouts: 7 bancos, nos dois formatos.

## Registro e segmento

Cada linha do arquivo é um **registro**. O tipo do registro diz o que a linha traz, como o cabeçalho do arquivo, um boleto ou o fechamento do arquivo. Ele fica na posição 8 no CNAB 240 e na posição 1 no CNAB 400.

No CNAB 400, o boleto tem um registro principal e, conforme o banco, registros que o complementam, cada um com o seu tipo. No Banco do Brasil, por exemplo, o boleto é o registro 7, e o registro 5 traz informações a mais, como os descontos 2 e 3.

No CNAB 240, os registros de boleto se dividem em **segmentos**, identificados por uma letra na posição 14. Cada segmento traz uma parte do boleto: o segmento P traz o título, como o valor e o vencimento, e o segmento Q traz o sacado, como o nome e o endereço. Alguns segmentos, como o Y, podem aparecer mais de uma vez no mesmo boleto, cada um com um código que diz o que ele contém.

## Cabeçalho e fechamento

- **Cabeçalho (header):** a primeira linha do arquivo, com os dados do banco e de quem envia o arquivo. Tem o tipo de registro `0`.
- **Fechamento (trailer):** a última linha do arquivo, que fecha o arquivo. Tem o tipo de registro `9`.

Nos manuais, essas linhas aparecem como header e trailer.

No CNAB 240, os boletos ficam dentro de **lotes**, e cada lote também tem o próprio cabeçalho, com o tipo `1`, e o próprio fechamento, com o tipo `5`.

## Boleto

Um boleto ocupa mais de uma linha: no CNAB 240, os segmentos P, Q e outros; no CNAB 400, o registro do boleto e os registros que o complementam, conforme o banco. A lib junta essas linhas e entrega cada boleto inteiro. Por isso, `boletoCount` conta boletos, e não linhas.

Nos manuais, o boleto também é chamado de **título**. Por isso, alguns campos levam esse nome, como `valor_do_titulo` e [`especie_do_titulo`](#espécie-do-título).

## Comando

Na remessa, cada boleto traz um **comando**: o código que diz ao banco o que fazer com ele. O mais comum é registrar um boleto novo, mas o comando também pode pedir uma mudança num boleto já registrado, como alterar o vencimento, conceder um desconto ou cobrar a multa.

No Banco do Brasil CNAB 400, por exemplo:

| Comando | O que pede ao banco  |
| :-----: | -------------------- |
|  `01`   | registrar o boleto   |
|  `02`   | baixar o boleto      |
|  `06`   | alterar o vencimento |
|  `31`   | conceder desconto    |
|  `35`   | cobrar multa         |
|  `36`   | dispensar multa      |

No CNAB 240, o mesmo papel é do código de movimento da remessa. Os códigos mudam de banco para banco, e a lista de cada um está no manual.

## Campo e chave

Um **campo** é um dado do boleto, guardado num trecho fixo de posições de um registro, como o valor do título nas posições 86 a 100 do segmento P. A **chave** é o nome do campo na lib, como `valor_do_titulo`. É por ela que o valor aparece em `fields` e que os erros de validação apontam o campo.

## Código e significado

Alguns campos guardam um **código**: um número ou uma letra que o banco usa no lugar do **significado**.

O mesmo código pode ter significados diferentes, conforme o banco e o formato. No código de juros, por exemplo:

| Arquivo      | Código | Significado |
| ------------ | :----: | ----------- |
| Bradesco 240 |  `3`   | isento      |
| Caixa 400    |  `3`   | taxa mensal |

Por isso, a lib entrega o código como ele vem no arquivo e traz funções que o traduzem. No código da lib, o significado se chama **tipo**, como em `getTipoDeJuros`. Como usar está em [Valores que dependem de um código](guia/03-lendo-arquivos.md#valores-que-dependem-de-um-código).

## Espécie do título

A **espécie do título** diz o que deu origem à cobrança, como uma duplicata, uma nota promissória ou uma mensalidade escolar. No arquivo, ela vem como um [código](#código-e-significado), e cada banco e formato tem a sua tabela. O código `02`, por exemplo, muda até dentro do mesmo banco:

| Arquivo      | Código | Espécie             |
| ------------ | :----: | ------------------- |
| Bradesco 240 |  `02`  | duplicata mercantil |
| Bradesco 400 |  `02`  | nota promissória    |

A lib traduz o código com `getEspecieDoTitulo`.

As tabelas de cada banco e as regras do campo estão na referência: [Espécie do título](referencia/campos/remessa/especie-do-titulo/README.md).

## Nosso número, seu número e uso da empresa

São três formas de identificar um boleto. "Nosso" e "seu" são do ponto de vista do banco:

| Nome               | O que identifica                                                                     | Campo            | Leitura                                             |
| ------------------ | ------------------------------------------------------------------------------------ | ---------------- | --------------------------------------------------- |
| **Nosso número**   | o boleto no banco                                                                    | `nosso_numero`   | por padrão                                          |
| **Seu número**     | o documento cobrado, no controle da empresa, como o número de uma nota fiscal        | `seu_numero`     | [campo extra](#campo-lido-por-padrão-e-campo-extra) |
| **Uso da empresa** | o que a empresa quiser: é um espaço livre para ela achar o boleto no próprio sistema | `uso_da_empresa` | campo extra                                         |

Para identificar um boleto, use o nosso número. O seu número e o uso da empresa são escritos por quem emite o boleto e podem se repetir, como nas parcelas de uma mesma nota.

Nos manuais, o uso da empresa também aparece como "número de controle do participante" ou "identificação do título na empresa".

As regras dos três campos estão na referência: [Identificação do título](referencia/campos/remessa/titulo/identificacao.md).

## Descontos

Um boleto pode ter até três **descontos**, conforme o banco e o formato. Cada um tem o seu valor e a sua data limite: quem paga até essa data tem direito ao desconto.

- **Desconto 1:** lido por padrão.
- **Descontos 2 e 3:** lidos como [campo extra](#campo-lido-por-padrão-e-campo-extra).

O valor pode ser em reais ou em percentual, conforme o [código](#código-e-significado) de cada desconto.

As regras de cada banco estão na referência: [Descontos](referencia/campos/remessa/descontos/README.md).

## Abatimento

O **abatimento** é uma redução no valor do título, que a empresa concede ao [sacado](#sacado). Diferente dos [descontos](#descontos), ele não tem data limite: vale em qualquer dia em que o boleto for pago.

A lib não lê o abatimento. Para ler esse valor, veja o exemplo do guia [Escrevendo campos](guia/05-escrevendo-campos.md).

## Dias corridos e dias úteis

Juros e descontos podem ser contados por dia, e alguns manuais dizem que dias contam:

- **Dias corridos:** todos os dias do calendário, inclusive sábados, domingos e feriados.
- **Dias úteis:** só os dias em que há expediente bancário, sem sábados, domingos e feriados.

Um boleto que vence numa sexta e é pago na segunda seguinte tem 3 dias corridos de atraso, mas só 1 dia útil.

Quando o manual diz qual contagem vale, o nome do [tipo](#código-e-significado) costuma trazê-la, como em `VALOR_POR_DIA_UTIL` nos juros e `VALOR_POR_ANTECIPACAO_DIA_CORRIDO` nos descontos. Quando o nome não traz, a página do campo na referência diz o que se sabe: [juros](referencia/campos/remessa/juros/codigo.md#tipo-de-juros) e [descontos](referencia/campos/remessa/descontos/codigo.md#tipo-de-desconto).

## Sacado

Sacado é quem paga o boleto, o mesmo que pagador. Circulares do Banco Central trocaram o nome sacado por pagador, e os manuais dos bancos passaram a usar pagador, mas sacado ainda aparece em vários trechos. A lib usa sacado nos nomes dos campos: os dados de quem paga terminam em `_do_sacado`, como `nome_do_sacado`, `documento_do_sacado` e `endereco_do_sacado`.

## Preenchimento e campo vazio

Cada campo tem um tamanho fixo no arquivo. Quando o valor é menor que o campo, o que sobra é preenchido:

- **Texto:** com espaços, quase sempre à direita, como `'MARIA     '` num campo de 10 posições.
- **Número:** com zeros à esquerda, como `0000015075` num campo de 10 posições.

Um campo está **vazio** quando só tem espaços. Em alguns campos, só zeros também contam como vazio. É o caso do nosso número, do seu número, do telefone e das datas e valores de juros, multa e descontos.

## Campo opcional e campo obrigatório

Um campo **opcional** pode vir vazio: a lib só valida o campo quando ele vem preenchido. 
Um campo **obrigatório** precisa vir preenchido: vazio, ele é um erro de validação. A [referência dos campos](referencia/campos/README.md) diz quais são opcionais em cada banco e formato.

Num campo que você escreve, use `optional()` para torná-lo opcional (veja [Escrevendo campos](guia/05-escrevendo-campos.md#aceitar-o-vazio-sem-mudar-a-classe)).

## Campo lido por padrão e campo extra

- **Campo lido por padrão:** aparece em toda leitura, sem configuração, como `nome_do_sacado` e `valor_do_titulo`.
- **Campo extra:** só é validado e lido quando passado a `validate` e a `read`. A lib traz listas prontas de campos extras, como `CNAB_EMAIL_FIELDS` e `CNAB_TELEFONE_FIELDS`, e quem usa a lib também pode [escrever os seus](guia/05-escrevendo-campos.md).

Como usar os campos extras está no guia [Campos extras](guia/04-campos-extras.md).
