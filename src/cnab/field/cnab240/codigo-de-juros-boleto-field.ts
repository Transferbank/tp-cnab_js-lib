import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CodeTableBoletoField } from '@cnab/field/code-table-boleto-field'
import { Cnab240LineTypeChecker } from '@cnab/utils/line-type-checker'
import { getJurosCodes } from '@cnab/bank/cnab-tipo-de-juros-tables'
import { blankIfZeros } from '@cnab/utils/phone-parser'

export class CodigoDeJurosBoletoField extends CodeTableBoletoField {
  readonly fieldKey = 'codigo_de_juros'
  readonly range: [number, number] = [118, 118]
  protected readonly zeroIsAbsent: boolean = true
  protected readonly fieldName = 'código de juros'

  shouldValidate(): boolean {
    return Cnab240LineTypeChecker.isSegmentoP(this.rawLine)
  }

  protected extractRawValue(): string {
    const rawValue = super.extractRawValue()
    return this.zeroIsAbsent ? blankIfZeros(rawValue) : rawValue
  }

  protected findCodes(bank: CnabBank, format: CnabFormat): Record<string, unknown> | undefined {
    return getJurosCodes(bank, format)
  }
}
