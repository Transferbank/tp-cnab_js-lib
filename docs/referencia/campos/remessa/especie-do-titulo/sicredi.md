# Espécies do título no Sicredi

Os [códigos de espécie do título](codigo.md) que o Sicredi aceita em cada formato. Uma espécie sem código no formato não existe nele, e um código fora da tabela recusa o arquivo. O que cada tipo de espécie quer dizer está em [Tipos de espécie](tipos.md).

| Tipo de espécie                      | CNAB 240 | CNAB 400 |
| ------------------------------------ | :------: | :------: |
| `DUPLICATA_MERCANTIL_POR_INDICACAO`  |   `03`   |   `A`    |
| `DUPLICATA_DE_SERVICO_POR_INDICACAO` |   `05`   |   `J`    |
| `DUPLICATA_RURAL`                    |   `06`   |   `B`    |
| `LETRA_DE_CAMBIO`                    |   `07`   |   `H`    |
| `NOTA_PROMISSORIA`                   |   `12`   |   `C`    |
| `NOTA_PROMISSORIA_RURAL`             |   `13`   |   `D`    |
| `NOTA_DE_SEGURO`                     |   `16`   |   `E`    |
| `RECIBO`                             |   `17`   |   `G`    |
| `NOTA_DE_DEBITO`                     |   `19`   |   `I`    |
| `BOLETO_DE_PROPOSTA`                 |   `32`   |   `O`    |
| `OUTRO`                              |   `99`   |   `K`    |

No CNAB 400, o código é uma letra.

## Fontes

As regras seguem os manuais do banco, no repositório da lib, em `src/cnab/bank/sicredi/cnab/<formato>/docs`.
