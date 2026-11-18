import { ImpliedDecimalBoletoField } from '@cnab/field/implied-decimal-boleto-field'
import { CnabOcorrenciaTable, isLiquidacao } from '@cnab/type/cnab-ocorrencia'
import { Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'

export abstract class ValorBoletoField extends ImpliedDecimalBoletoField {
  protected readonly recordType: string = '1'
  protected readonly liquidacaoOnlyTable: CnabOcorrenciaTable | null = null

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isDetalhe(this.rawLine, this.recordType) && this.isReadableOcorrencia()
  }

  private isReadableOcorrencia(): boolean {
    if (this.liquidacaoOnlyTable == null) {
      return true
    }
    const code = this.extractRangeFromLine(108, 110)
    return isLiquidacao(this.liquidacaoOnlyTable, code)
  }
}
