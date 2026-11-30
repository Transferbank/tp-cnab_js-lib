import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { DataDeDesconto2BoletoField as Cnab400DataDeDesconto2BoletoField } from '@cnab/field/cnab400/data-de-desconto-2-boleto-field'
import { Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'

export class DataDeDesconto2BoletoField extends Cnab400DataDeDesconto2BoletoField {
  static readonly bank = CnabBank.BANCODOBRASIL
  static readonly format = CnabFormat.CNAB400
  readonly range: [number, number] = [4, 9]
  protected readonly recordType: string = '5'

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isRegistro(this.rawLine, this.recordType, '07')
  }
}
