# Código de ocorrência

O `codigo_de_ocorrencia` diz o que aconteceu com o boleto. É um [código](../../../../conceitos.md#código-e-significado) de 2 caracteres, e cada banco e formato tem a sua tabela, com dezenas deles. O código `02`, por exemplo:

| Arquivo             | Código | O que aconteceu            |
| ------------------- | :----: | -------------------------- |
| Banco do Brasil 400 |  `02`  | o banco registrou o boleto |
| Caixa 400           |  `02`  | o boleto foi baixado       |

Para você não depender dessas tabelas, a lib junta os códigos em **grupos**, iguais para todos os bancos.

## Traduzindo o código

```ts
import { getOcorrencia, getOcorrenciaDescription } from '@fx55/cnab-lib-ts'

for (const boleto of cnabFile.read().boletos) {
  const codigo = boleto.fields.codigo_de_ocorrencia as string
  getOcorrencia(cnabFile.bank, cnabFile.format, codigo) // ex: CnabOcorrencia.LIQUIDACAO
  getOcorrenciaDescription(cnabFile.bank, cnabFile.format, codigo) // ex: 'Liquidação Normal'
}
```

- **`getOcorrencia`** devolve o grupo. Use-o para decidir o que fazer com o boleto.
- **`getOcorrenciaDescription`** devolve a descrição do código no manual do banco. Use-a para mostrar o detalhe a uma pessoa.

Para um código que não está na tabela do banco, o grupo é `OUTRA` e a descrição é `null`.

## Grupos

| `CnabOcorrencia`       | O que quer dizer                                      |
| ---------------------- | ----------------------------------------------------- |
| `ENTRADA_CONFIRMADA`   | o banco registrou o boleto                            |
| `ENTRADA_REJEITADA`    | o banco recusou o registro do boleto                  |
| `LIQUIDACAO`           | o boleto foi pago                                     |
| `BAIXA`                | o boleto saiu da carteira sem pagamento               |
| `ESTORNO`              | um pagamento ou uma baixa anterior foi desfeito       |
| `PAGAMENTO_PENDENTE`   | o pagamento foi recebido, mas ainda não foi efetivado |
| `INSTRUCAO_CONFIRMADA` | o banco acatou uma instrução ou alteração da remessa  |
| `INSTRUCAO_REJEITADA`  | o banco recusou uma instrução ou alteração da remessa |
| `PROTESTO`             | movimento do protesto ou do cartório                  |
| `TARIFA`               | débito de tarifas ou custas                           |
| `DDA`                  | reconhecimento ou recusa do boleto no DDA             |
| `NEGATIVACAO`          | inclusão, exclusão ou rejeição de negativação         |
| `PIX`                  | situação do QR Code Pix do boleto                     |
| `INFORMATIVO`          | aviso sem efeito no boleto                            |
| `OUTRA`                | código fora da tabela de ocorrências do banco         |

O **DDA** (Débito Direto Autorizado) é o serviço em que o pagador recebe os boletos pelo próprio banco.

## Ao gerar um arquivo

Informe o código do banco, e não o grupo: um boleto pago é `06` no Banco do Brasil e `21` na Caixa. Os códigos estão no manual e, separados por grupo, em `src/cnab/bank/<banco>/cnab/cnab400/retorno/ocorrencia-table.ts`, no repositório da lib.

## Fontes

Os códigos e as descrições seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`. Os grupos são da lib.
