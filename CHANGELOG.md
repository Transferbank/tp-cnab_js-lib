# Changelog

Mudanças da `@fx55/cnab-lib-ts` por versão. As versões seguem o [versionamento semântico](https://semver.org/lang/pt-BR/).

## Não publicado

### Mudanças que podem quebrar

- Os códigos de juros e de multa são validados pela tabela de cada banco. Um arquivo com código fora da tabela, antes aceito, passa a ser recusado por `read()`.
- O primeiro desconto é lido por padrão nos 14 layouts. Um arquivo com código de desconto fora da tabela do banco, ou com data ou valor do primeiro desconto em formato inválido, antes aceito, passa a ser recusado por `read()`. Com `CNAB_DESCONTOS_2_E_3_FIELDS`, no Banco do Brasil 240, também é recusado um código dos descontos 2 e 3 que não repete o código do primeiro desconto, ou, na entrada de um título (movimento `01`), um código do terceiro desconto sem código no segundo. No Banco do Brasil 400, também é recusado um boleto novo (comando `01`, fora da modalidade Vendor) com o segundo desconto sem o primeiro, ou com o terceiro sem o segundo. Nos boletos com desconto, `codigo_de_desconto_1`, `data_de_desconto_1` e `valor_de_desconto_1` passam a aparecer em `fields`.
- No CNAB 240, a primeira linha precisa ser um header de arquivo e a última um trailer de arquivo (tipo de registro `0` e `9` na posição 8). Um arquivo truncado ou sem essas linhas, antes aceito, passa a ser recusado por `read()` com `CnabInvalidRecordTypeError`. Antes, a última linha era tratada como trailer, fosse qual fosse, e um segmento de boleto nessa posição era descartado da leitura sem erro.
- `especie_do_titulo` é obrigatório nos 14 layouts. Um arquivo com a espécie em branco ou com um código fora da tabela do banco, antes aceito, passa a ser recusado por `read()`.
- No Banco do Brasil, juros e multa dos boletos de espécie `31` (cartão de crédito) ou `32` (boleto de proposta) não são validados nem lidos. Um arquivo com juros ou multa inválidos nesses boletos, antes recusado, passa a ser aceito, e esses campos deixam de aparecer em `read()`. Nos demais boletos do Banco do Brasil, os erros de juros e de multa aparecem depois dos outros erros do boleto, e as chaves desses campos entram em `fields` depois das demais.

### Adicionado

- Juros: `juros` nos 14 layouts, `codigo_de_juros` nos layouts que têm o código, a data de juros como campo extra (`CNAB_DATA_DE_JUROS_FIELDS`) e `getTipoDeJuros` com `CnabTipoDeJuros`.
- Multa: `multa` nos 14 layouts, `codigo_de_multa` nos layouts que têm o código, a data de multa como campo extra (`CNAB_DATA_DE_MULTA_FIELDS`) e `getTipoDeMulta` com `CnabTipoDeMulta`.
- Espécie do título: `especie_do_titulo` nos 14 layouts e `getEspecieDoTitulo` com `CnabEspecieDoTitulo`.
- Descontos: o primeiro desconto nos 14 layouts (`codigo_de_desconto_1` nos layouts que têm o código ou que marcam o desconto por dia, como o `777777` do Banco do Brasil 400 e a instrução `30` do Itaú 400; `data_de_desconto_1` e `valor_de_desconto_1`), o segundo e o terceiro do Banco do Brasil como campos extras (`CNAB_DESCONTOS_2_E_3_FIELDS`) e `getTipoDeDesconto` com `CnabTipoDeDesconto`. Nos boletos de espécie `31` e `32` do Banco do Brasil, os descontos não são validados nem lidos, como juros e multa.
- Código do erro: `CnabGenericFieldError` traz `code`, com um valor de `CnabFieldErrorCode`, para identificar o motivo sem depender do texto da mensagem. Por enquanto, têm código próprio o campo com formato inválido (`INVALID_FORMAT`), o código de desconto diferente do primeiro (`DESCONTO_CODE_MISMATCH`) e o desconto sem o anterior (`MISSING_PREVIOUS_DESCONTO`). Os outros vêm com `OTHER`.
- Validação e leitura no boleto inteiro: todo campo recebe as linhas do boleto, como `CnabNumberedLine`, em `validateInGroup`, que decide o resultado final da validação, e em `readInGroup`, que decide o valor lido. Por padrão, os dois mantêm o resultado e o valor da linha. Dentro deles, `readFieldInGroup` lê outro campo em qualquer linha do mesmo boleto.

### Corrigido

- `read()` não lê mais as linhas de header e trailer como parte dos boletos: um campo de boleto que aceitasse a linha de trailer era lido no último boleto.
- No CNAB 240, o header e o trailer de lote não entram mais no boleto anterior. Antes, o último boleto de um lote recebia o trailer do lote e, em arquivos com vários lotes, o header do lote seguinte. As duas linhas continuam validadas, agora também o header do primeiro lote, que antes ficava de fora.
