import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { ValorDeDesconto2BoletoField as Cnab400ValorDeDesconto2BoletoField } from '@cnab/field/cnab400/valor-de-desconto-2-boleto-field'
import { Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'

export class ValorDeDesconto2BoletoField extends Cnab400ValorDeDesconto2BoletoField {
  static readonly bank = CnabBank.BANCODOBRASIL
  static readonly format = CnabFormat.CNAB400
  readonly range: [number, number] = [10, 26]
  protected readonly recordType: string = '5'

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isRegistro(this.rawLine, this.recordType, '07')
  }
}
