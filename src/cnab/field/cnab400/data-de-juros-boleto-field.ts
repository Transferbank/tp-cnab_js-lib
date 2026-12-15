import { DateBoletoField } from '@cnab/field/date-boleto-field'
import { parseDateDDMMAA } from '@cnab/utils/date-parser'
import { Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'

export class DataDeJurosBoletoField extends DateBoletoField {
  readonly fieldKey = 'data_de_juros'
  readonly range: [number, number] = [78, 83]
  protected readonly recordType: string = '1'
  protected readonly invalidDateIsAbsent: boolean = false

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isDetalhe(this.rawLine, this.recordType)
  }

  protected extractRawValue(): string {
    const rawValue = super.extractRawValue()
    return this.invalidDateIsAbsent && this.parseDate(rawValue) == null ? '' : rawValue
  }

  protected parseDate(rawValue: string): Date | null {
    return parseDateDDMMAA(rawValue)
  }
}
