import { CnabBoletoGroupRule } from '@cnab/type/cnab-boleto-group-rule'
import { Cnab240LineTypeChecker } from '@cnab/utils/line-type-checker'

export abstract class Cnab240BoletoGroupRule extends CnabBoletoGroupRule {
  isBoletoLine(rawLine: string): boolean {
    return !Cnab240LineTypeChecker.isHeaderLote(rawLine) && !Cnab240LineTypeChecker.isTrailerLote(rawLine)
  }
}
