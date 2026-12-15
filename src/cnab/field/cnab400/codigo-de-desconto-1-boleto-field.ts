import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CodeTableBoletoField } from '@cnab/field/code-table-boleto-field'
import { Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'
import { getDescontoCodes } from '@cnab/bank/cnab-tipo-de-desconto-tables'
import { blankIfZeros } from '@cnab/utils/phone-parser'

export abstract class CodigoDeDesconto1BoletoField extends CodeTableBoletoField {
  readonly fieldKey: string = 'codigo_de_desconto_1'
  abstract readonly range: [number, number]
  protected readonly recordType: string = '1'
  protected readonly fieldName = 'código de desconto'

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isDetalhe(this.rawLine, this.recordType)
  }

  protected extractRawValue(): string {
    return blankIfZeros(super.extractRawValue())
  }

  protected findCodes(bank: CnabBank, format: CnabFormat): Record<string, unknown> | undefined {
    return getDescontoCodes(bank, format)
  }
}
