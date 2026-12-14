# Espécies do título no Santander

Os [códigos de espécie do título](codigo.md) que o Santander aceita em cada formato. Uma espécie sem código no formato não existe nele, e um código fora da tabela recusa o arquivo. O que cada tipo de espécie quer dizer está em [Tipos de espécie](tipos.md).

| Tipo de espécie               |  CNAB 240   | CNAB 400 |
| ----------------------------- | :---------: | :------: |
| `CHEQUE`                      |    `97`     |          |
| `DUPLICATA_MERCANTIL`         |    `02`     |   `01`   |
| `DUPLICATA_DE_SERVICO`        |    `04`     |   `06`   |
| `LETRA_DE_CAMBIO`             | `07` e `30` |   `07`   |
| `NOTA_PROMISSORIA`            |    `12`     |   `02`   |
| `NOTA_PROMISSORIA_RURAL`      |    `13`     |          |
| `NOTA_PROMISSORIA_DIRETA`     |    `98`     |          |
| `RECIBO`                      |    `17`     |   `05`   |
| `APOLICE_DE_SEGURO`           |    `20`     |   `03`   |
| `CARTAO_DE_CREDITO`           |    `31`     |   `19`   |
| `BOLETO_DE_PROPOSTA`          |    `32`     |   `08`   |
| `BOLETO_DE_DEPOSITO_E_APORTE` |    `33`     |   `33`   |

No CNAB 240, a letra de câmbio tem dois códigos: `07` para o banco 353 e `30` para o banco 008, como diz o manual.

## Fontes

As regras seguem os manuais do banco, no repositório da lib, em `src/cnab/bank/santander/cnab/<formato>/docs`.
