# Vencimento e valor do título

A data de vencimento e o valor do boleto. Os dois são [lidos por padrão](../../../../conceitos.md#campo-lido-por-padrão-e-campo-extra) e são [obrigatórios](../../../../conceitos.md#campo-opcional-e-campo-obrigatório) nos 14 [layouts](../../../../conceitos.md#formato-e-layout).

## `data_de_vencimento`

| Tipo   | O que traz                   | Validação           |
| ------ | ---------------------------- | ------------------- |
| `Date` | data de vencimento do boleto | uma data que existe |

A data chega como `Date`. No CNAB 400, o ano tem só dois dígitos. Como ele é lido está em [Datas](../../../../guia/03-lendo-arquivos.md#datas).

Uma data impossível, como 31/02, recusa o arquivo. A lib não confere se o vencimento já passou.

## `valor_do_titulo`

| Tipo     | O que traz                | Validação      |
| -------- | ------------------------- | -------------- |
| `number` | valor do boleto, em reais | maior que zero |

O arquivo grava o valor sem vírgula, com 2 [casas decimais](../../../../guia/03-lendo-arquivos.md#números-com-casas-decimais). Os dígitos `15075`, por exemplo, chegam como `150.75`.

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
