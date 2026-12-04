import { CnabBoletoGroupRule } from '@cnab/type/cnab-boleto-group-rule'
import { Cnab240LineTypeChecker } from '@cnab/utils/line-type-checker'

export class Cnab240BoletoGroupRule extends CnabBoletoGroupRule {
  isBoletoStart(rawLine: string): boolean {
    return Cnab240LineTypeChecker.isSegmentoP(rawLine)
  }

  isGroupStart(rawLine: string): boolean {
    return this.isBoletoStart(rawLine) || Cnab240LineTypeChecker.isHeaderLote(rawLine) || Cnab240LineTypeChecker.isTrailerLote(rawLine)
  }
}
