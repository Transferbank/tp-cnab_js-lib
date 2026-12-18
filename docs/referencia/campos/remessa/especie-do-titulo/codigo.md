# Código da espécie

O código que diz qual é a [espécie do título](../../../../conceitos.md#espécie-do-título). É [lido por padrão](../../../../conceitos.md#campo-lido-por-padrão-e-campo-extra) e é [obrigatório](../../../../conceitos.md#campo-opcional-e-campo-obrigatório) nos 14 [layouts](../../../../conceitos.md#formato-e-layout).

## `especie_do_titulo`

| Tipo     | O que traz          | Validação                                        |
| -------- | ------------------- | ------------------------------------------------ |
| `string` | o código da espécie | não pode vir vazio; um código da tabela do banco |

O código chega como [texto](../../../../guia/03-lendo-arquivos.md#texto). São dois dígitos, exceto no Sicredi CNAB 400, que usa uma letra.

Os códigos que cada banco aceita estão nas [páginas de cada banco](README.md#páginas).

## Tipo de espécie

O mesmo código tem significados diferentes em cada banco e formato, e a lib chama o significado de **tipo** (veja [Código e significado](../../../../conceitos.md#código-e-significado)). Para não depender dos códigos de cada banco, traduza o código com `getEspecieDoTitulo` (veja [Valores que dependem de um código](../../../../guia/03-lendo-arquivos.md#valores-que-dependem-de-um-código)):

```ts
import { getEspecieDoTitulo } from '@fx55/cnab-lib-ts'

for (const boleto of cnabFile.read().boletos) {
  const codigo = (boleto.fields.especie_do_titulo as string | undefined) ?? null
  getEspecieDoTitulo(cnabFile.bank, cnabFile.format, codigo) // ex: CnabEspecieDoTitulo.DUPLICATA_MERCANTIL
}
```

Exemplos do mesmo código em arquivos diferentes:

| Banco e formato     | `especie_do_titulo` | Tipo de espécie       |
| ------------------- | ------------------- | --------------------- |
| Banco do Brasil 240 | `'02'`              | `DUPLICATA_MERCANTIL` |
| Banco do Brasil 400 | `'02'`              | `NOTA_PROMISSORIA`    |
| Itaú 240            | `'02'`              | `NOTA_PROMISSORIA`    |
| Sicredi 400         | `'C'`               | `NOTA_PROMISSORIA`    |

O código "outros" das tabelas dos bancos é traduzido como `OUTRO`. Na maioria é o `99`; na Caixa 400 é o `09`, e no Sicredi 400, o `K`.

O que cada tipo de espécie quer dizer está em [Tipos de espécie](tipos.md).

O que `getEspecieDoTitulo` devolve:

- **Código da tabela:** a espécie do código.
- **Código vazio ou fora da tabela:** `null`. Num arquivo válido isso não acontece, porque o campo é obrigatório e a validação recusa um código fora da tabela.

Nos [juros](../juros/codigo.md#tipo-de-juros) e na [multa](../multa/codigo.md#tipo-de-multa) é diferente: lá, um código fora da tabela devolve `OUTRO`.

## Espécies que mudam outros campos

No Banco do Brasil CNAB 240 e 400, os boletos de espécie `31` (cartão de crédito) e `32` (boleto de proposta) não cobram juros nem multa e não concedem desconto. Nesses boletos, a lib não valida nem lê esses campos, e eles não aparecem em `fields`. O que muda em cada grupo está em:

- [Juros](../juros/README.md#espécies-31-e-32-do-banco-do-brasil);
- [Multa](../multa/README.md#espécies-31-e-32-do-banco-do-brasil);
- [Descontos](../descontos/README.md).

Outros manuais também restringem essas espécies:

- **Bradesco CNAB 400:** no cartão de crédito (`31`), o boleto não deve ter juros, multa, desconto nem [abatimento](../../../../conceitos.md#abatimento).
- **Santander CNAB 400:** no boleto de proposta (`08`) e no cartão de crédito (`19`), o boleto não pode cobrar juros nem multa.

A lib aplica a regra só no Banco do Brasil. Nos outros bancos, os campos de juros, multa e desconto dessas espécies são validados e lidos como nos demais boletos.

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
