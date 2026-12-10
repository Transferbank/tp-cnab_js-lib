# Conceitos

## Remessa e retorno

Arquivo de **remessa** é o que a empresa que emite os boletos envia ao banco: os boletos a registrar e as instruções sobre eles, como conceder um desconto ou mudar o vencimento. Arquivo de **retorno** é o que o banco devolve depois: o que aconteceu com cada boleto, como registro aceito ou recusado, pagamento e baixa.

Por enquanto, a lib lê e valida arquivos de remessa. A leitura do retorno está em desenvolvimento.

## Formato

Os arquivos seguem um de dois formatos, que diferem na idade, no padrão e na organização:

- **CNAB 400:** o mais antigo. Cada linha tem 400 caracteres, e não há um padrão comum: cada banco define o próprio layout. O arquivo tem um cabeçalho, as linhas dos boletos e um fechamento.
- **CNAB 240:** o mais novo, criado pela FEBRABAN como padrão para todos os bancos. Cada linha tem 240 caracteres, e o arquivo é organizado em lotes, com os boletos divididos em segmentos. Os bancos seguem o padrão, mas cada um tem as suas variações.

A lib descobre o formato pelo tamanho da primeira linha. Cada banco tem um manual para cada formato, e as posições dos dados mudam de um formato para o outro.

## Registro e segmento

Cada linha do arquivo é um **registro**. O tipo do registro diz o que a linha traz, como o cabeçalho do arquivo, um boleto ou o fechamento do arquivo. Ele fica na posição 8 no CNAB 240 e na posição 1 no CNAB 400.

No CNAB 240, os registros de boleto se dividem em **segmentos**, identificados por uma letra na posição 14. Cada segmento traz uma parte do boleto: o segmento P traz o título, como o valor e o vencimento, e o segmento Q traz o sacado, como o nome e o endereço.

## Cabeçalho e fechamento

- **Cabeçalho (header):** a primeira linha do arquivo, com os dados do banco e de quem envia o arquivo. Tem o tipo de registro `0`.
- **Fechamento (trailer):** a última linha do arquivo, que fecha o arquivo. Tem o tipo de registro `9`.

Nos manuais, essas linhas aparecem como header e trailer.

No CNAB 240, os boletos ficam dentro de **lotes**, e cada lote também tem o próprio cabeçalho, com o tipo `1`, e o próprio fechamento, com o tipo `5`.

## Boleto

Um boleto ocupa mais de uma linha: no CNAB 240, os segmentos P, Q e outros; no CNAB 400, o registro do boleto e os registros que o complementam, conforme o banco. A lib junta essas linhas e entrega cada boleto inteiro. Por isso, `boletoCount` conta boletos, e não linhas.

Nos manuais, o boleto também é chamado de **título**. Por isso, alguns campos levam esse nome, como `valor_do_titulo` e `especie_do_titulo`.

## Campo e chave

Um **campo** é um dado do boleto, guardado num trecho fixo de posições de um registro, como o valor do título nas posições 86 a 100 do segmento P. A **chave** é o nome do campo na lib, como `valor_do_titulo`. É por ela que o valor aparece em `fields` e que os erros de validação apontam o campo.

## Sacado

Sacado é quem paga o boleto, o mesmo que pagador. Circulares do Banco Central trocaram o nome sacado por pagador, e os manuais dos bancos passaram a usar pagador, mas sacado ainda aparece em vários trechos. A lib usa sacado nos nomes dos campos: os dados de quem paga terminam em `_do_sacado`, como `nome_do_sacado`, `documento_do_sacado` e `endereco_do_sacado`.

## Campo opcional e campo obrigatório

Um campo **opcional** pode vir vazio: a lib só valida o campo quando ele vem preenchido. 
Um campo **obrigatório** precisa vir preenchido: vazio, ele é um erro de validação. A [referência dos campos](referencia/campos/README.md) diz quais são opcionais em cada banco e formato.

## Campo lido por padrão e campo extra

- **Campo lido por padrão:** aparece em toda leitura, sem configuração, como `nome_do_sacado` e `valor_do_titulo`.
- **Campo extra:** só é validado e lido quando passado a `validate` e a `read`. A lib traz listas prontas de campos extras, como `CNAB_EMAIL_FIELDS` e `CNAB_TELEFONE_FIELDS`, e quem usa a lib também pode escrever os seus.

Como usar os campos extras está no guia [Campos extras](guia/04-campos-extras.md).
