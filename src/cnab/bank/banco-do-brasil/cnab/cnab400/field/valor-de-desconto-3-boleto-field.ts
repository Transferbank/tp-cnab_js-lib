import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { ValorDeDesconto3BoletoField as Cnab400ValorDeDesconto3BoletoField } from '@cnab/field/cnab400/valor-de-desconto-3-boleto-field'
import { Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'

export class ValorDeDesconto3BoletoField extends Cnab400ValorDeDesconto3BoletoField {
  static readonly bank = CnabBank.BANCODOBRASIL
  static readonly format = CnabFormat.CNAB400
  readonly range: [number, number] = [33, 49]
  protected readonly recordType: string = '5'

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isRegistro(this.rawLine, this.recordType, '07')
  }
}
