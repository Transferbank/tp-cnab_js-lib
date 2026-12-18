import { DateBoletoField } from '@cnab/field/date-boleto-field'
import { parseDateDDMMAAAA } from '@cnab/utils/date-parser'

export abstract class DataBoletoField extends DateBoletoField {
  protected parseDate(rawValue: string): Date | null {
    return parseDateDDMMAAAA(rawValue)
  }
}
