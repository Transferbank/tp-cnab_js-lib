import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CodeTableBoletoField } from '@cnab/field/code-table-boleto-field'
import { Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'
import { getJurosCodes } from '@cnab/bank/cnab-tipo-de-juros-tables'
import { blankIfZeros } from '@cnab/utils/phone-parser'

export class CodigoDeJurosBoletoField extends CodeTableBoletoField {
  readonly fieldKey = 'codigo_de_juros'
  readonly range: [number, number] = [77, 77]
  protected readonly zeroIsAbsent: boolean = true
  protected readonly recordType: string = '1'
  protected readonly fieldName = 'código de juros'

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isDetalhe(this.rawLine, this.recordType)
  }

  protected extractRawValue(): string {
    const rawValue = super.extractRawValue()
    return this.zeroIsAbsent ? blankIfZeros(rawValue) : rawValue
  }

  protected findCodes(bank: CnabBank, format: CnabFormat): Record<string, unknown> | undefined {
    return getJurosCodes(bank, format)
  }
}
