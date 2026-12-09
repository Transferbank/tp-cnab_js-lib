import { DateBoletoField } from '@cnab/field/date-boleto-field'
import { parseDateDDMMAA } from '@cnab/utils/date-parser'
import { Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'

export class DataDeDesconto1BoletoField extends DateBoletoField {
  readonly fieldKey: string = 'data_de_desconto_1'
  readonly range: [number, number] = [174, 179]
  protected readonly recordType: string = '1'
  protected readonly noDateValues: string[] = []

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isDetalhe(this.rawLine, this.recordType)
  }

  protected extractRawValue(): string {
    const rawValue = super.extractRawValue()
    return this.noDateValues.includes(rawValue) ? '' : rawValue
  }

  protected parseDate(rawValue: string): Date | null {
    return parseDateDDMMAA(rawValue)
  }
}
