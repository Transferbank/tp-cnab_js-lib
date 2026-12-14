# Multa

A multa que o boleto cobra por atraso. Ela é cobrada uma vez só, ao contrário dos [juros](../juros/README.md), que crescem a cada dia.

A multa vem em até três campos, cada um com uma página:

- [Código](codigo.md): diz como ler o valor, em reais ou como percentual;
- [Valor](valor.md): o valor ou o percentual da multa;
- [Data](data.md): o dia a partir do qual a multa é cobrada.

## Campos

| Chave             | Tipo     | Leitura                            | Página              |
| ----------------- | -------- | ---------------------------------- | ------------------- |
| `codigo_de_multa` | `string` | padrão                             | [Código](codigo.md) |
| `multa`           | `number` | padrão                             | [Valor](valor.md)   |
| `data_de_multa`   | `Date`   | extra: `CNAB_DATA_DE_MULTA_FIELDS` | [Data](data.md)     |

Na coluna "Leitura", **padrão** é um campo lido em toda leitura, e **extra** é um campo lido só quando a lista dele é passada a `validate()` e `read()` (veja [Campo lido por padrão e campo extra](../../../../conceitos.md#campo-lido-por-padrão-e-campo-extra)).

Os três são [opcionais](../../../../conceitos.md#campo-opcional-e-campo-obrigatório) em todos os layouts que os têm: [vazios](../../../../conceitos.md#preenchimento-e-campo-vazio) ou zerados, não aparecem em `fields`.

## Por banco e formato

- ⚠️ opcional: o campo pode vir vazio, e então não aparece em `fields`;
- ❌ o [layout](../../../../conceitos.md#formato-e-layout) não tem o campo, e ele nunca aparece em `fields`;
- 📌 o layout não tem o campo de código, porque o banco cobra a multa sempre do mesmo jeito.

| Banco e formato     |    Código     | Valor | Data |
| ------------------- | :-----------: | :---: | :--: |
| Banco do Brasil 240 |      ⚠️       |  ⚠️   |  ⚠️  |
| Banco do Brasil 400 |      ⚠️       |  ⚠️   |  ⚠️  |
| Bradesco 240        |      ⚠️       |  ⚠️   |  ⚠️  |
| Bradesco 400        |      ⚠️       |  ⚠️   |  ❌  |
| Caixa 240           |      ⚠️       |  ⚠️   |  ⚠️  |
| Caixa 400           |  📌 em reais  |  ⚠️   |  ⚠️  |
| Itaú 240            |      ⚠️       |  ⚠️   |  ⚠️  |
| Itaú 400            |      ⚠️       |  ⚠️   |  ⚠️  |
| Santander 240       |      ⚠️       |  ⚠️   |  ⚠️  |
| Santander 400       |      ⚠️       |  ⚠️   |  ⚠️  |
| Sicoob 240          |      ⚠️       |  ⚠️   |  ⚠️  |
| Sicoob 400          | 📌 percentual |  ⚠️   |  ❌  |
| Sicredi 240         |      ⚠️       |  ⚠️   |  ⚠️  |
| Sicredi 400         |      ⚠️       |  ⚠️   |  ⚠️  |

### Notas da tabela

- **📌 em reais (Caixa CNAB 400):** o valor é em reais, e `getTipoDeMulta` devolve `VALOR_FIXO`.
- **📌 percentual (Sicoob CNAB 400):** o valor é um percentual do [valor do título](../titulo/vencimento-e-valor.md#valor_do_titulo), e `getTipoDeMulta` devolve `PERCENTUAL`.
- **Banco do Brasil CNAB 400 e Itaú CNAB 400:** os três campos vêm num [registro](../../../../conceitos.md#registro-e-segmento) opcional, o registro 5 no Banco do Brasil e o registro 2 no Itaú. Sem esse registro, eles não aparecem em `fields`.
- **Comando 35 do Banco do Brasil CNAB 400:** o manual também permite mandar a multa no registro 7, com o [comando](../../../../conceitos.md#comando) 35 (cobrar multa). A lib lê a multa só do registro 5, e a multa mandada pelo comando 35 não aparece em `fields`.

## Espécies 31 e 32 do Banco do Brasil

Na [espécie](../especie-do-titulo/codigo.md#espécies-que-mudam-outros-campos) `31` (cartão de crédito) e `32` (boleto de proposta) do Banco do Brasil CNAB 240 e 400, o boleto não cobra multa. Nesses boletos, a lib não valida nem lê o código, o valor e a data da multa, e eles não aparecem em `fields`.

Nesses boletos, o tipo que `getTipoDeMulta` devolve não vale.

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
