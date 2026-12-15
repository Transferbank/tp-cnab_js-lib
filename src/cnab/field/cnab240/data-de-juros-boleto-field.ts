import { DateBoletoField } from '@cnab/field/date-boleto-field'
import { parseDateDDMMAAAA } from '@cnab/utils/date-parser'
import { Cnab240LineTypeChecker } from '@cnab/utils/line-type-checker'

export class DataDeJurosBoletoField extends DateBoletoField {
  readonly fieldKey = 'data_de_juros'
  readonly range: [number, number] = [119, 126]
  protected readonly invalidDateIsAbsent: boolean = false

  shouldValidate(): boolean {
    return Cnab240LineTypeChecker.isSegmentoP(this.rawLine)
  }

  protected extractRawValue(): string {
    const rawValue = super.extractRawValue()
    return this.invalidDateIsAbsent && this.parseDate(rawValue) == null ? '' : rawValue
  }

  protected parseDate(rawValue: string): Date | null {
    return parseDateDDMMAAAA(rawValue)
  }
}
