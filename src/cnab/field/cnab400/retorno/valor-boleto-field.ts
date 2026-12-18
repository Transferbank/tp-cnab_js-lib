import { ImpliedDecimalBoletoField } from '@cnab/field/implied-decimal-boleto-field'
import { Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'
import { formatImpliedDecimal } from '@cnab/utils/value-formatter'

export abstract class ValorBoletoField extends ImpliedDecimalBoletoField {
  protected readonly recordType: string = '1'

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isDetalhe(this.rawLine, this.recordType)
  }

  protected isWritable(value: unknown): value is number {
    return typeof value === 'number' && Number.isFinite(value)
  }

  protected formatValue(value: number | null, length: number): string {
    return formatImpliedDecimal(value ?? 0, length, this.decimals)
  }
}
