import { DateBoletoField } from '@cnab/field/date-boleto-field'
import { parseDateDDMMAAAA } from '@cnab/utils/date-parser'
import { Cnab240LineTypeChecker } from '@cnab/utils/line-type-checker'

export class DataDeDesconto1BoletoField extends DateBoletoField {
  readonly fieldKey: string = 'data_de_desconto_1'
  readonly range: [number, number] = [143, 150]

  shouldValidate(): boolean {
    return Cnab240LineTypeChecker.isSegmentoP(this.rawLine)
  }

  protected parseDate(rawValue: string): Date | null {
    return parseDateDDMMAAAA(rawValue)
  }
}
