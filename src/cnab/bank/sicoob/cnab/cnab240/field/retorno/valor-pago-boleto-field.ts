import { ValorPagoBoletoField as Cnab240ValorPagoBoletoField } from '@cnab/field/cnab240/retorno/valor-pago-boleto-field'
import { CodigoDeOcorrenciaBoletoField } from '@cnab/field/cnab240/retorno/codigo-de-ocorrencia-boleto-field'
import { isLiquidacao } from '@cnab/type/cnab-ocorrencia'
import { SICOOB_CNAB240_OCORRENCIA_TABLE } from '@cnab/bank/sicoob/cnab/cnab240/retorno/ocorrencia-table'

// Sem confirmação do banco: o manual define o campo como o pagamento efetuado pelo pagador, mas não diz o que vem sem pagamento.
// A leitura só na liquidação segue o que foi observado em retornos do Sicoob, em que a baixa por protesto repete o valor do título.
// Fica assim até haver confirmação, porque sem o filtro essa baixa seria lida como pagamento.
export class ValorPagoBoletoField extends Cnab240ValorPagoBoletoField {
  shouldValidate(): boolean {
    const codigo = new CodigoDeOcorrenciaBoletoField(this.rawLine, this.lineNumber).value ?? ''
    return super.shouldValidate() && isLiquidacao(SICOOB_CNAB240_OCORRENCIA_TABLE, codigo)
  }
}
