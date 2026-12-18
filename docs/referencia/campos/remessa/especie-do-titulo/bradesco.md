# Espécies do título no Bradesco

Os [códigos de espécie do título](codigo.md) que o Bradesco aceita em cada formato. Uma espécie sem código no formato não existe nele, e um código fora da tabela recusa o arquivo. O que cada tipo de espécie quer dizer está em [Tipos de espécie](tipos.md).

| Tipo de espécie                      | CNAB 240 | CNAB 400 |
| ------------------------------------ | :------: | :------: |
| `CHEQUE`                             |   `01`   |          |
| `DUPLICATA_MERCANTIL`                |   `02`   |   `01`   |
| `DUPLICATA_MERCANTIL_POR_INDICACAO`  |   `03`   |          |
| `DUPLICATA_DE_SERVICO`               |   `04`   |   `12`   |
| `DUPLICATA_DE_SERVICO_POR_INDICACAO` |   `05`   |          |
| `DUPLICATA_RURAL`                    |   `06`   |          |
| `LETRA_DE_CAMBIO`                    |   `07`   |   `10`   |
| `NOTA_DE_CREDITO_COMERCIAL`          |   `08`   |          |
| `NOTA_DE_CREDITO_A_EXPORTACAO`       |   `09`   |          |
| `NOTA_DE_CREDITO_INDUSTRIAL`         |   `10`   |          |
| `NOTA_DE_CREDITO_RURAL`              |   `11`   |          |
| `NOTA_PROMISSORIA`                   |   `12`   |   `02`   |
| `NOTA_PROMISSORIA_RURAL`             |   `13`   |          |
| `TRIPLICATA_MERCANTIL`               |   `14`   |          |
| `TRIPLICATA_DE_SERVICO`              |   `15`   |          |
| `NOTA_DE_SEGURO`                     |   `16`   |   `03`   |
| `RECIBO`                             |   `17`   |   `05`   |
| `FATURA`                             |   `18`   |          |
| `NOTA_DE_DEBITO`                     |   `19`   |   `11`   |
| `APOLICE_DE_SEGURO`                  |   `20`   |          |
| `MENSALIDADE_ESCOLAR`                |   `21`   |          |
| `PARCELA_DE_CONSORCIO`               |   `22`   |          |
| `NOTA_FISCAL`                        |   `23`   |          |
| `DOCUMENTO_DE_DIVIDA`                |   `24`   |          |
| `CEDULA_DE_PRODUTO_RURAL`            |   `25`   |          |
| `WARRANT`                            |   `26`   |          |
| `DIVIDA_ATIVA_DE_ESTADO`             |   `27`   |          |
| `DIVIDA_ATIVA_DE_MUNICIPIO`          |   `28`   |          |
| `DIVIDA_ATIVA_DA_UNIAO`              |   `29`   |          |
| `ENCARGOS_CONDOMINIAIS`              |   `30`   |          |
| `CARTAO_DE_CREDITO`                  |   `31`   |   `31`   |
| `BOLETO_DE_PROPOSTA`                 |   `32`   |   `32`   |
| `BOLETO_DE_DEPOSITO_E_APORTE`        |   `33`   |   `33`   |
| `OUTRO`                              |   `99`   |   `99`   |

## Fontes

As regras seguem os manuais do banco, no repositório da lib, em `src/cnab/bank/bradesco/cnab/<formato>/docs`.
