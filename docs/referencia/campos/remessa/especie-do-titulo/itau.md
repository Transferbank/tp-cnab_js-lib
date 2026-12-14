# Espécies do título no Itaú

Os [códigos de espécie do título](codigo.md) que o Itaú aceita em cada formato. Uma espécie sem código no formato não existe nele, e um código fora da tabela recusa o arquivo. O que cada tipo de espécie quer dizer está em [Tipos de espécie](tipos.md).

| Tipo de espécie                  | CNAB 240 | CNAB 400 |
| -------------------------------- | :------: | :------: |
| `DUPLICATA_MERCANTIL`            |   `01`   |   `01`   |
| `DUPLICATA_DE_SERVICO`           |   `08`   |   `08`   |
| `LETRA_DE_CAMBIO`                |   `09`   |   `09`   |
| `NOTA_PROMISSORIA`               |   `02`   |   `02`   |
| `NOTA_DE_SEGURO`                 |   `03`   |   `03`   |
| `RECIBO`                         |   `05`   |   `05`   |
| `NOTA_DE_DEBITO`                 |   `13`   |   `13`   |
| `MENSALIDADE_ESCOLAR`            |   `04`   |   `04`   |
| `DOCUMENTO_DE_DIVIDA`            |   `15`   |   `15`   |
| `ENCARGOS_CONDOMINIAIS`          |   `16`   |   `16`   |
| `BOLETO_DE_PROPOSTA`             |   `18`   |   `18`   |
| `CONTRATO`                       |   `06`   |   `06`   |
| `COSSEGUROS`                     |   `07`   |   `07`   |
| `CONTA_DE_PRESTACAO_DE_SERVICOS` |   `17`   |   `17`   |
| `OUTRO`                          |   `99`   |   `99`   |

## Fontes

As regras seguem os manuais do banco, no repositório da lib, em `src/cnab/bank/itau/cnab/<formato>/docs`.
