import { DateBoletoField } from '@cnab/field/date-boleto-field'
import { parseDateDDMMAA } from '@cnab/utils/date-parser'
import { Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'
import { formatDateDDMMAA } from '@cnab/utils/value-formatter'

export abstract class DataBoletoField extends DateBoletoField {
  protected readonly recordType: string = '1'

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isDetalhe(this.rawLine, this.recordType)
  }

  protected parseDate(rawValue: string): Date | null {
    return parseDateDDMMAA(rawValue)
  }

  protected isWritable(value: unknown): value is Date {
    return value instanceof Date && !Number.isNaN(value.getTime())
  }

  protected formatValue(value: Date | null, length: number): string {
    return value == null ? '0'.repeat(length) : formatDateDDMMAA(value)
  }
}
