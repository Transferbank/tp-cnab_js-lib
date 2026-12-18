# Espécies do título no Banco do Brasil

Os [códigos de espécie do título](codigo.md) que o Banco do Brasil aceita em cada formato. Uma espécie sem código no formato não existe nele, e um código fora da tabela recusa o arquivo. O que cada tipo de espécie quer dizer está em [Tipos de espécie](tipos.md).

| Tipo de espécie               | CNAB 240 | CNAB 400 |
| ----------------------------- | :------: | :------: |
| `CHEQUE`                      |   `01`   |   `10`   |
| `DUPLICATA_MERCANTIL`         |   `02`   |   `01`   |
| `DUPLICATA_DE_SERVICO`        |   `04`   |   `12`   |
| `DUPLICATA_RURAL`             |   `06`   |          |
| `LETRA_DE_CAMBIO`             |   `07`   |   `08`   |
| `NOTA_PROMISSORIA`            |   `12`   |   `02`   |
| `NOTA_DE_SEGURO`              |   `16`   |   `03`   |
| `RECIBO`                      |   `17`   |   `05`   |
| `NOTA_DE_DEBITO`              |   `19`   |   `13`   |
| `APOLICE_DE_SEGURO`           |   `20`   |   `15`   |
| `WARRANT`                     |   `26`   |   `09`   |
| `DIVIDA_ATIVA_DE_ESTADO`      |   `27`   |   `26`   |
| `DIVIDA_ATIVA_DE_MUNICIPIO`   |   `28`   |   `27`   |
| `DIVIDA_ATIVA_DA_UNIAO`       |   `29`   |   `25`   |
| `CARTAO_DE_CREDITO`           |   `31`   |   `31`   |
| `BOLETO_DE_PROPOSTA`          |   `32`   |   `32`   |
| `BOLETO_DE_DEPOSITO_E_APORTE` |   `33`   |   `33`   |

## Fontes

As regras seguem os manuais do banco, no repositório da lib, em `src/cnab/bank/banco-do-brasil/cnab/<formato>/docs`.
