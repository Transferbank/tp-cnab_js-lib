# Descontos

Os [descontos](../../../../conceitos.md#descontos) que o boleto concede a quem paga até uma data limite. Um boleto pode ter até três descontos, conforme o banco e o formato. Cada desconto vem em até três campos: código, data e valor. As páginas são divididas por campo, e cada uma vale para os três descontos:

- [Código](codigo.md): diz como ler o valor, em reais ou como percentual, até a data ou por dia de antecipação;
- [Data](data.md): a data limite do desconto;
- [Valor](valor.md): o valor ou o percentual do desconto.

A lib entrega os descontos como estão no arquivo. Quem usa a lib decide como aplicá-los.

## Campos

| Desconto | Chaves                                                               | Leitura                              |
| -------- | -------------------------------------------------------------------- | ------------------------------------ |
| 1        | `codigo_de_desconto_1`, `data_de_desconto_1` e `valor_de_desconto_1` | padrão                               |
| 2        | `codigo_de_desconto_2`, `data_de_desconto_2` e `valor_de_desconto_2` | extra: `CNAB_DESCONTOS_2_E_3_FIELDS` |
| 3        | `codigo_de_desconto_3`, `data_de_desconto_3` e `valor_de_desconto_3` | extra: `CNAB_DESCONTOS_2_E_3_FIELDS` |

Na coluna "Leitura", **padrão** é um campo lido em toda leitura, e **extra** é um campo lido só quando a lista dele é passada a `validate()` e `read()` (veja [Campo lido por padrão e campo extra](../../../../conceitos.md#campo-lido-por-padrão-e-campo-extra)).

```ts
import { CNAB_DESCONTOS_2_E_3_FIELDS } from '@fx55/cnab-lib-ts'

const cnab = cnabFile.read(CNAB_DESCONTOS_2_E_3_FIELDS)
```

Todos são [opcionais](../../../../conceitos.md#campo-opcional-e-campo-obrigatório) em todos os layouts que os têm: [vazios](../../../../conceitos.md#preenchimento-e-campo-vazio) ou zerados, não aparecem em `fields`.

## Por banco e formato

- ⚠️ opcional: o campo pode vir vazio, e então não aparece em `fields`;
- ❌ o [layout](../../../../conceitos.md#formato-e-layout) não tem o campo, ou a lib não o lê, e ele nunca aparece em `fields`;
- 📌 o layout não tem o campo de código, porque o banco só aceita desconto em valor até a data.

| Banco e formato     | Código 1 | Data 1 | Valor 1 | Código 2 e 3 | Data 2 e 3 | Valor 2 e 3 |
| ------------------- | :------: | :----: | :-----: | :----------: | :--------: | :---------: |
| Banco do Brasil 240 |    ⚠️    |   ⚠️   |   ⚠️    |      ⚠️      |     ⚠️     |     ⚠️      |
| Banco do Brasil 400 |   ⚠️ ¹   |   ⚠️   |   ⚠️    |      📌      |     ⚠️     |     ⚠️      |
| Bradesco 240        |    ⚠️    |   ⚠️   |   ⚠️    |      ⚠️      |     ⚠️     |     ⚠️      |
| Bradesco 400        |    📌    |   ⚠️   |   ⚠️    |      📌      |     ⚠️     |     ⚠️      |
| Caixa 240           |    ⚠️    |   ⚠️   |   ⚠️    |      ⚠️      |     ⚠️     |     ⚠️      |
| Caixa 400           |    ⚠️    |   ⚠️   |   ⚠️    |      ❌      |     ❌     |     ❌      |
| Itaú 240            |    📌    |   ⚠️   |   ⚠️    |      📌      |     ⚠️     |     ⚠️      |
| Itaú 400            |   ⚠️ ¹   |   ⚠️   |   ⚠️    |     ❌ ²     |    ❌ ²    |    ❌ ²     |
| Santander 240       |    ⚠️    |   ⚠️   |   ⚠️    |      ⚠️      |     ⚠️     |     ⚠️      |
| Santander 400       |    📌    |   ⚠️   |   ⚠️    |     📌 ³     |    ⚠️ ³    |    ⚠️ ³     |
| Sicoob 240          |    ⚠️    |   ⚠️   |   ⚠️    |      ⚠️      |     ⚠️     |     ⚠️      |
| Sicoob 400          |    📌    |   ⚠️   |   ⚠️    |      ❌      |     ❌     |     ❌      |
| Sicredi 240         |    ⚠️    |   ⚠️   |   ⚠️    |      ⚠️      |     ⚠️     |     ⚠️      |
| Sicredi 400         |    ⚠️    |   ⚠️   |   ⚠️    |     ❌ ⁴     |     ⚠️     |     ⚠️      |

### Notas da tabela

1. **Banco do Brasil 400 e Itaú 400:** o layout não tem campo de código. `codigo_de_desconto_1` só aparece quando o desconto é por dia de antecipação (veja [Desconto por dia no Banco do Brasil 400 e no Itaú 400](codigo.md#desconto-por-dia-no-banco-do-brasil-400-e-no-itaú-400)).
2. **Itaú 400:** o banco só aceita os descontos 2 e 3 para quem tem um cadastro específico, e, nesse caso, eles ficam no lugar de outros dados. Como o cadastro não aparece no arquivo, a lib não lê os descontos 2 e 3. Quem tem o cadastro pode lê-los com um campo próprio (veja [Escrevendo campos](../../../../guia/05-escrevendo-campos.md)).
3. **Santander 400:** só tem o desconto 2. O valor dele divide o campo com o [abatimento](../../../../conceitos.md#abatimento) (veja [`valor_de_desconto_2`](valor.md#valor_de_desconto_2)).
4. **Sicredi 400:** os descontos 2 e 3 não têm código, e o manual não diz o tipo deles.

No CNAB 400, os descontos 2 e 3 vêm num [registro](../../../../conceitos.md#registro-e-segmento) opcional: o registro 5 no Banco do Brasil, o 2 no Bradesco e o 7 no Sicredi. Sem esse registro, eles não aparecem em `fields`.

## Espécies 31 e 32 do Banco do Brasil

Na [espécie](../especie-do-titulo/codigo.md#espécies-que-mudam-outros-campos) `31` (cartão de crédito) e `32` (boleto de proposta) do Banco do Brasil CNAB 240 e 400, o boleto não concede desconto. Nesses boletos, a lib não valida nem lê os campos dos três descontos, e eles não aparecem em `fields`.

Nesses boletos, o tipo que `getTipoDeDesconto` devolve não vale.

## Comandos do Banco do Brasil 400

No Banco do Brasil CNAB 400, os campos do primeiro desconto também guardam outros dados, conforme o [comando](../../../../conceitos.md#comando) do boleto. Por isso, a lib só lê o primeiro desconto nos comandos:

- `01` (registrar o boleto), fora da modalidade Vendor;
- `31` (conceder desconto);
- `33` (retificar os dados do desconto);
- `34` (alterar a data do desconto).

## Regras que a lib não aplica

Os manuais têm outras regras sobre os descontos que a lib não valida. Elas ficam com quem usa a lib:

- **Preenchimento:** vários manuais pedem a data nos códigos de desconto até a data e a mesma unidade, valor ou percentual, nos três descontos. Na Caixa, os códigos de desconto por dia aceitam um desconto só e nenhuma data.
- **Banco do Brasil 240:** o código de desconto por dia (`3`) não aceita descontos 2 e 3.
- **Banco do Brasil 400:** com o desconto por dia (`777777`), o banco não aceita descontos 2 e 3.
- **Bradesco 400 e Sicredi 400:** o desconto por dia de antecipação vem em um campo próprio (posições 83 a 92), que a lib não lê. Um boleto que só tenha esse desconto é lido como se não tivesse desconto. No Sicredi 400, o manual diz que ele não vale quando o boleto tem os descontos 1, 2 ou 3.

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
