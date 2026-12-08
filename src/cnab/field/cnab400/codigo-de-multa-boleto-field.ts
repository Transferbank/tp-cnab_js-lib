import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CodeTableBoletoField } from '@cnab/field/code-table-boleto-field'
import { Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'
import { getMultaCodes } from '@cnab/bank/cnab-tipo-de-multa-tables'
import { blankIfZeros } from '@cnab/utils/phone-parser'

export class CodigoDeMultaBoletoField extends CodeTableBoletoField {
  readonly fieldKey = 'codigo_de_multa'
  readonly range: [number, number] = [78, 78]
  protected readonly zeroIsAbsent: boolean = true
  protected readonly recordType: string = '1'
  protected readonly fieldName = 'código de multa'

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isDetalhe(this.rawLine, this.recordType)
  }

  protected extractRawValue(): string {
    const rawValue = super.extractRawValue()
    return this.zeroIsAbsent ? blankIfZeros(rawValue) : rawValue
  }

  protected findCodes(bank: CnabBank, format: CnabFormat): Record<string, unknown> | undefined {
    return getMultaCodes(bank, format)
  }
}
