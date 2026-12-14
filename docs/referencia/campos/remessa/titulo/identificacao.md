# Identificação do título

Os três campos que identificam o boleto: o nosso número, o seu número e o uso da empresa. O que cada um identifica e qual usar está em [Nosso número, seu número e uso da empresa](../../../../conceitos.md#nosso-número-seu-número-e-uso-da-empresa).

## Campos

| Chave            | Tipo     | Leitura                             | O que traz                                                    | Validação |
| ---------------- | -------- | ----------------------------------- | ------------------------------------------------------------- | --------- |
| `nosso_numero`   | `string` | padrão                              | número do boleto no banco                                     | nenhuma   |
| `seu_numero`     | `string` | extra: `CNAB_SEU_NUMERO_FIELDS`     | número do documento cobrado, como uma nota fiscal             | nenhuma   |
| `uso_da_empresa` | `string` | extra: `CNAB_USO_DA_EMPRESA_FIELDS` | espaço livre para a empresa achar o boleto no próprio sistema | nenhuma   |

Para ler o seu número e o uso da empresa de uma vez, use `CNAB_IDENTIFICATION_FIELDS` (veja o guia [Campos extras](../../../../guia/04-campos-extras.md)).

Os três são [opcionais](../../../../conceitos.md#campo-opcional-e-campo-obrigatório), e qualquer texto é aceito. Chegam como [texto](../../../../guia/03-lendo-arquivos.md#números-que-são-texto), com os zeros à esquerda. Só com zeros, contam como [vazios](../../../../conceitos.md#preenchimento-e-campo-vazio) e não aparecem em `fields`.

Em quantos [layouts](../../../../conceitos.md#formato-e-layout) cada um existe:

| Campo            | Layouts  | Fora de qual    |
| ---------------- | -------- | --------------- |
| `nosso_numero`   | 14 de 14 | nenhum          |
| `seu_numero`     | 14 de 14 | nenhum          |
| `uso_da_empresa` | 13 de 14 | Sicredi 400     |

## `nosso_numero`

É o número que o banco usa para o boleto. Cada boleto tem o seu, e por isso é o campo certo para saber de qual boleto se trata.

O seu número e o uso da empresa não servem para isso, porque podem se repetir entre boletos.

Dois cuidados ao usar o nosso número:

- **Pode não vir na remessa.** Em vários bancos, quem gera o nosso número pode ser o banco. Nesse caso, a empresa envia o campo com zeros ou espaços, e o banco informa o número depois, no [arquivo de retorno](../../../../conceitos.md#remessa-e-retorno). Na remessa, `nosso_numero` não aparece em `fields`.
- **O formato muda de banco para banco.** O tamanho e o que vai dentro do número seguem o manual de cada banco: alguns incluem o número do convênio (o contrato de cobrança da empresa com o banco), a carteira (a modalidade de cobrança contratada) ou o dígito verificador. Compare nossos números só entre boletos do mesmo banco.

## `seu_numero`

É escrito por quem emite o boleto e pode se repetir, como nas parcelas de uma mesma nota.

No Banco do Brasil 400, o seu número pode vir também num [registro](../../../../conceitos.md#registro-e-segmento) 5, que aceita até 15 caracteres. Quando vem nos dois lugares, vale o do registro 5.

## `uso_da_empresa`

É um espaço livre, que a empresa preenche como quiser. Nos manuais, também aparece como "número de controle do participante" ou "identificação do título na empresa".

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
