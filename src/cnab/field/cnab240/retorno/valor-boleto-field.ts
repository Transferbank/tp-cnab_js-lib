import { ImpliedDecimalBoletoField } from '@cnab/field/implied-decimal-boleto-field'
import { CnabOcorrenciaTable, isLiquidacao } from '@cnab/type/cnab-ocorrencia'

export abstract class ValorBoletoField extends ImpliedDecimalBoletoField {
  protected readonly liquidacaoOnlyTable: CnabOcorrenciaTable | null = null

  protected isReadableOcorrencia(): boolean {
    if (this.liquidacaoOnlyTable == null) {
      return true
    }
    const code = this.extractRangeFromLine(15, 17)
    return isLiquidacao(this.liquidacaoOnlyTable, code)
  }
}
