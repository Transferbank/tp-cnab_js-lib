import { ImpliedDecimalBoletoField } from '@cnab/field/implied-decimal-boleto-field'
import { CnabFieldClass } from '@cnab/type/cnab-field'
import { CodigoDeOcorrenciaBoletoField } from '@cnab/field/cnab240/retorno/codigo-de-ocorrencia-boleto-field'
import { CnabOcorrenciaTable, isLiquidacao } from '@cnab/type/cnab-ocorrencia'

export abstract class ValorBoletoField extends ImpliedDecimalBoletoField {
  protected readonly liquidacaoOnlyTable: CnabOcorrenciaTable | null = null
  protected readonly ocorrenciaField: CnabFieldClass<string> = CodigoDeOcorrenciaBoletoField

  protected isReadableOcorrencia(): boolean {
    if (this.liquidacaoOnlyTable == null) {
      return true
    }
    const code = new this.ocorrenciaField(this.rawLine, this.lineNumber).value ?? ''
    return isLiquidacao(this.liquidacaoOnlyTable, code)
  }
}
