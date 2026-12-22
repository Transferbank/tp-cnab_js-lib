# Changelog

Mudanças da `@fx55/cnab-lib-ts` por versão. As versões seguem o [versionamento semântico](https://semver.org/lang/pt-BR/).

## Não publicado

### Mudanças que podem quebrar

`read()` passa a recusar arquivos que antes aceitava, quando:

- os juros, a multa ou o primeiro desconto trazem um código, valor ou data inválidos;
- a espécie do título está em branco ou não existe na tabela do banco;
- no CNAB 240, falta o cabeçalho ou o fechamento do arquivo (erro `CnabInvalidRecordTypeError`), ou o cabeçalho do primeiro lote tem o tamanho errado.

Campos próprios de boleto não leem mais as linhas de cabeçalho e fechamento do arquivo nem, no CNAB 240, as do lote.

A abertura do arquivo lança `CnabFileTypeNotRecognizedException` quando o cabeçalho não diz se ele é remessa ou retorno.

### Adicionado

- `fileType`, que diz se o arquivo aberto é remessa ou retorno (`CnabFileType`).
- Leitura do arquivo de retorno de todos os bancos, CNAB 240 e CNAB 400. Os campos estão em [Campos do retorno](https://github.com/Transferbank/tp-cnab_js-lib/blob/master/docs/referencia/campos/retorno/README.md).
- Códigos de ocorrência do retorno: `getOcorrencia` diz o que aconteceu com o boleto, em grupos iguais para todos os bancos, e `getOcorrenciaDescription` traz a descrição do banco.
- Juros: `juros` e `codigo_de_juros`, traduzido por `getTipoDeJuros`. A data é um campo extra, em `CNAB_DATA_DE_JUROS_FIELDS`.
- Multa: `multa` e `codigo_de_multa`, traduzido por `getTipoDeMulta`. A data é um campo extra, em `CNAB_DATA_DE_MULTA_FIELDS`.
- Espécie do título: `especie_do_titulo`, traduzida por `getEspecieDoTitulo`.
- Primeiro desconto: `valor_de_desconto_1`, `data_de_desconto_1` e `codigo_de_desconto_1`, traduzido por `getTipoDeDesconto`. O segundo e o terceiro são campos extras, em `CNAB_DESCONTOS_2_E_3_FIELDS`.
- `code` em `CnabGenericFieldError` (`CnabFieldErrorCode`), para identificar o motivo sem depender da mensagem.
- `header` e `trailer` no resultado de `read()`, com os campos próprios do cabeçalho e do fechamento do arquivo.
- Escrita do arquivo de retorno CNAB 400 de todos os bancos, com `CnabWriter.write`.
- `validateInGroup`, `readInGroup` e `readFieldInGroup`, para campos próprios que dependem de outras linhas do boleto.

### Corrigido

- O último boleto não recebe mais dados das linhas de cabeçalho e fechamento do arquivo ou do lote.
