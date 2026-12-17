# Data da ocorrência

O dia em que aconteceu o que diz o [código de ocorrência](codigo.md). Vale para qualquer ocorrência, e não só para o pagamento: numa baixa, por exemplo, é o dia da baixa.

É um campo [opcional](../../../../conceitos.md#campo-opcional-e-campo-obrigatório).

## `data_de_ocorrencia`

| Tipo   | O que traz          | Validação       |
| ------ | ------------------- | --------------- |
| `Date` | o dia da ocorrência | uma data válida |

A data chega como [`Date`, à meia-noite no fuso local](../../../../guia/03-lendo-arquivos.md#datas). Zerada no arquivo, ela não aparece em `fields`.

## Regras por banco

- **Itaú 240:** o manual diz que é a data em que o banco gerou o arquivo, que pode não ser o dia da ocorrência.

## Fontes

As regras seguem os manuais de cada banco, no repositório da lib, em `src/cnab/bank/<banco>/cnab/<formato>/docs`.
