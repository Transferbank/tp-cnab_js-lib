# Referência dos campos

Esta referência descreve cada campo que a lib lê: o que ele traz, em quais bancos e formatos existe e as regras de cada um.

Os campos estão agrupados por assunto. Cada grupo tem uma página, e os campos com regras próprias têm uma página só deles:

- **[Sacado](../../conceitos.md#sacado):** [visão geral](remessa/sacado/README.md), [nome](remessa/sacado/nome.md), [documento](remessa/sacado/documento.md), [endereço](remessa/sacado/endereco.md) e [contato](remessa/sacado/contato.md)
- **[Título](../../conceitos.md#boleto):** [visão geral](remessa/titulo/README.md), [vencimento e valor](remessa/titulo/vencimento-e-valor.md), [identificação](remessa/titulo/identificacao.md) e [parcela](remessa/titulo/parcela.md)
- **Juros, multa e descontos:** juros ([visão geral](remessa/juros/README.md), [código](remessa/juros/codigo.md), [valor](remessa/juros/valor.md) e [data](remessa/juros/data.md)), multa ([visão geral](remessa/multa/README.md), [código](remessa/multa/codigo.md), [valor](remessa/multa/valor.md) e [data](remessa/multa/data.md)) e descontos ([visão geral](remessa/descontos/README.md), [código](remessa/descontos/codigo.md), [data](remessa/descontos/data.md) e [valor](remessa/descontos/valor.md))
- **[Espécie](../../conceitos.md#espécie-do-título):** [visão geral](remessa/especie-do-titulo/README.md), [código](remessa/especie-do-titulo/codigo.md), [tipos](remessa/especie-do-titulo/tipos.md) e os códigos de cada banco: [Banco do Brasil](remessa/especie-do-titulo/banco-do-brasil.md), [Bradesco](remessa/especie-do-titulo/bradesco.md), [Caixa](remessa/especie-do-titulo/caixa.md), [Itaú](remessa/especie-do-titulo/itau.md), [Santander](remessa/especie-do-titulo/santander.md), [Sicoob](remessa/especie-do-titulo/sicoob.md) e [Sicredi](remessa/especie-do-titulo/sicredi.md)

Por enquanto, a lib só lê arquivos de [remessa](../../conceitos.md#remessa-e-retorno). Os campos do retorno vão ficar em [`retorno/`](retorno/README.md).

## Todas as chaves

Cada coluna da tabela diz:

- **Chave:** a [chave](../../conceitos.md#campo-e-chave) do campo, com que o valor aparece em `fields`. O link leva à seção do campo na página do grupo.
- **Tipo:** o tipo do valor em `fields`. Como cada tipo chega, com casas decimais e zeros à esquerda, está em [Como os valores chegam](../../guia/03-lendo-arquivos.md#como-os-valores-chegam).
- **Leitura:** **padrão** para um campo lido em toda leitura, ou **extra** para um campo lido só quando a lista indicada é passada a `validate()` e `read()` (veja [Campo lido por padrão e campo extra](../../conceitos.md#campo-lido-por-padrão-e-campo-extra)).
- **Layouts:** em quantos dos 14 [layouts](../../conceitos.md#formato-e-layout) o campo existe. Quais são está na página de cada campo.

| Chave                                                                           | Tipo       | Leitura                              | Layouts  |
| ------------------------------------------------------------------------------- | ---------- | ------------------------------------ | -------- |
| [`bairro_do_sacado`](remessa/sacado/endereco.md#bairro_do_sacado)               | `string`   | padrão                               | 11 de 14 |
| [`celular_do_sacado`](remessa/sacado/contato.md#celular_do_sacado)              | `string`   | extra: `CNAB_TELEFONE_FIELDS`        | 4 de 14  |
| [`cep_do_sacado`](remessa/sacado/endereco.md#cep_do_sacado)                     | `string`   | padrão                               | 14 de 14 |
| [`cidade_do_sacado`](remessa/sacado/endereco.md#cidade_do_sacado)               | `string`   | padrão                               | 12 de 14 |
| [`codigo_de_desconto_1`](remessa/descontos/codigo.md#codigo_de_desconto_1)      | `string`   | padrão                               | 10 de 14 |
| [`codigo_de_desconto_2`](remessa/descontos/codigo.md#codigo_de_desconto_2)      | `string`   | extra: `CNAB_DESCONTOS_2_E_3_FIELDS` | 6 de 14  |
| [`codigo_de_desconto_3`](remessa/descontos/codigo.md#codigo_de_desconto_3)      | `string`   | extra: `CNAB_DESCONTOS_2_E_3_FIELDS` | 6 de 14  |
| [`codigo_de_juros`](remessa/juros/codigo.md#codigo_de_juros)                    | `string`   | padrão                               | 8 de 14  |
| [`codigo_de_multa`](remessa/multa/codigo.md#codigo_de_multa)                    | `string`   | padrão                               | 12 de 14 |
| [`data_de_desconto_1`](remessa/descontos/data.md#data_de_desconto_1)            | `Date`     | padrão                               | 14 de 14 |
| [`data_de_desconto_2`](remessa/descontos/data.md#data_de_desconto_2)            | `Date`     | extra: `CNAB_DESCONTOS_2_E_3_FIELDS` | 11 de 14 |
| [`data_de_desconto_3`](remessa/descontos/data.md#data_de_desconto_3)            | `Date`     | extra: `CNAB_DESCONTOS_2_E_3_FIELDS` | 10 de 14 |
| [`data_de_juros`](remessa/juros/data.md#data_de_juros)                          | `Date`     | extra: `CNAB_DATA_DE_JUROS_FIELDS`   | 10 de 14 |
| [`data_de_multa`](remessa/multa/data.md#data_de_multa)                          | `Date`     | extra: `CNAB_DATA_DE_MULTA_FIELDS`   | 12 de 14 |
| [`data_de_vencimento`](remessa/titulo/vencimento-e-valor.md#data_de_vencimento) | `Date`     | padrão                               | 14 de 14 |
| [`ddd_do_sacado`](remessa/sacado/contato.md#ddd_do_sacado)                      | `string`   | extra: `CNAB_TELEFONE_FIELDS`        | 4 de 14  |
| [`documento_do_sacado`](remessa/sacado/documento.md#documento_do_sacado)        | `string`   | padrão                               | 14 de 14 |
| [`emails_do_sacado`](remessa/sacado/contato.md#emails_do_sacado)                | `string[]` | extra: `CNAB_EMAIL_FIELDS`           | 6 de 14  |
| [`endereco_do_sacado`](remessa/sacado/endereco.md#endereco_do_sacado)           | `string`   | padrão                               | 14 de 14 |
| [`especie_do_titulo`](remessa/especie-do-titulo/codigo.md#especie_do_titulo)    | `string`   | padrão                               | 14 de 14 |
| [`juros`](remessa/juros/valor.md#juros)                                         | `number`   | padrão                               | 14 de 14 |
| [`multa`](remessa/multa/valor.md#multa)                                         | `number`   | padrão                               | 14 de 14 |
| [`nome_do_sacado`](remessa/sacado/nome.md#nome_do_sacado)                       | `string`   | padrão                               | 14 de 14 |
| [`nosso_numero`](remessa/titulo/identificacao.md#nosso_numero)                  | `string`   | padrão                               | 14 de 14 |
| [`parcela`](remessa/titulo/parcela.md#parcela)                                  | `number`   | extra: `CNAB_PARCELA_FIELDS`         | 14 de 14 |
| [`seu_numero`](remessa/titulo/identificacao.md#seu_numero)                      | `string`   | extra: `CNAB_SEU_NUMERO_FIELDS`      | 14 de 14 |
| [`total_de_parcelas`](remessa/titulo/parcela.md#total_de_parcelas)              | `number`   | extra: `CNAB_PARCELA_FIELDS`         | 14 de 14 |
| [`uf_do_sacado`](remessa/sacado/endereco.md#uf_do_sacado)                       | `string`   | padrão                               | 12 de 14 |
| [`uso_da_empresa`](remessa/titulo/identificacao.md#uso_da_empresa)              | `string`   | extra: `CNAB_USO_DA_EMPRESA_FIELDS`  | 13 de 14 |
| [`valor_de_desconto_1`](remessa/descontos/valor.md#valor_de_desconto_1)         | `number`   | padrão                               | 14 de 14 |
| [`valor_de_desconto_2`](remessa/descontos/valor.md#valor_de_desconto_2)         | `number`   | extra: `CNAB_DESCONTOS_2_E_3_FIELDS` | 11 de 14 |
| [`valor_de_desconto_3`](remessa/descontos/valor.md#valor_de_desconto_3)         | `number`   | extra: `CNAB_DESCONTOS_2_E_3_FIELDS` | 10 de 14 |
| [`valor_do_titulo`](remessa/titulo/vencimento-e-valor.md#valor_do_titulo)       | `number`   | padrão                               | 14 de 14 |
