# Juros

Os juros que o boleto cobra por atraso, que os manuais chamam de **juros de mora**. Eles crescem a cada dia depois do vencimento. A multa, cobrada uma vez só, está em [Multa](../multa/README.md).

Os juros vêm em até três campos, cada um com uma página:

- [Código](codigo.md): diz como ler o valor, em reais ou como percentual, por dia ou por mês;
- [Valor](valor.md): o valor ou o percentual dos juros;
- [Data](data.md): o dia em que os juros começam.

## Campos

| Chave             | Tipo     | Leitura                            | Página              |
| ----------------- | -------- | ---------------------------------- | ------------------- |
| `codigo_de_juros` | `string` | padrão                             | [Código](codigo.md) |
| `juros`           | `number` | padrão                             | [Valor](valor.md)   |
| `data_de_juros`   | `Date`   | extra: `CNAB_DATA_DE_JUROS_FIELDS` | [Data](data.md)     |

Na coluna "Leitura", **padrão** é um campo lido em toda leitura, e **extra** é um campo lido só quando a lista dele é passada a `validate()` e `read()` (veja [Campo lido por padrão e campo extra](../../../../conceitos.md#campo-lido-por-padrão-e-campo-extra)).

Os três são [opcionais](../../../../conceitos.md#campo-opcional-e-campo-obrigatório) em todos os layouts que os têm: [vazios](../../../../conceitos.md#preenchimento-e-campo-vazio) ou zerados, não aparecem em `fields`.

## Por banco e formato

- ⚠️ opcional: o campo pode vir vazio, e então não aparece em `fields`;
- ❌ o [layout](../../../../conceitos.md#formato-e-layout) não tem o campo, e ele nunca aparece em `fields`;
- 📌 o layout não tem o campo de código, porque o banco cobra os juros sempre do mesmo jeito.

| Banco e formato     |   Código   | Valor | Data |
| ------------------- | :--------: | :---: | :--: |
| Banco do Brasil 240 |     ⚠️     |  ⚠️   |  ⚠️  |
| Banco do Brasil 400 | 📌 por dia |  ⚠️   |  ❌  |
| Bradesco 240        |     ⚠️     |  ⚠️   |  ⚠️  |
| Bradesco 400        | 📌 por dia |  ⚠️   |  ❌  |
| Caixa 240           |     ⚠️     |  ⚠️   |  ⚠️  |
| Caixa 400           |     ⚠️     |  ⚠️   |  ⚠️  |
| Itaú 240            | 📌 por dia |  ⚠️   |  ⚠️  |
| Itaú 400            | 📌 por dia |  ⚠️   |  ⚠️  |
| Santander 240       |     ⚠️     |  ⚠️   |  ⚠️  |
| Santander 400       | 📌 por dia |  ⚠️   |  ❌  |
| Sicoob 240          |     ⚠️     |  ⚠️   |  ⚠️  |
| Sicoob 400          | 📌 ao mês  |  ⚠️   |  ❌  |
| Sicredi 240         |     ⚠️     |  ⚠️   |  ⚠️  |
| Sicredi 400         |     ⚠️     |  ⚠️   |  ⚠️  |

### Notas da tabela

- **📌 por dia:** o valor é em reais por dia corrido de atraso, e `getTipoDeJuros` devolve `VALOR_POR_DIA`.
- **📌 ao mês (Sicoob CNAB 400):** o valor é um percentual ao mês, e `getTipoDeJuros` devolve `TAXA_MENSAL`.
- **❌ na data:** o banco cobra os juros desde o primeiro dia de atraso.

## Espécies 31 e 32 do Banco do Brasil

Na [espécie](../especie-do-titulo/codigo.md#espécies-que-mudam-outros-campos) `31` (cartão de crédito) e `32` (boleto de proposta) do Banco do Brasil, o boleto não cobra juros. Nesses boletos, a lib não valida nem lê os campos de juros, e eles não aparecem em `fields`:

- **CNAB 240:** código, valor e data;
- **CNAB 400:** valor, o único campo de juros do layout.

Nesses boletos, o tipo que `getTipoDeJuros` devolve não vale.

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
