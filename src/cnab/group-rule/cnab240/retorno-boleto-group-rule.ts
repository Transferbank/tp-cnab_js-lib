import { Cnab240BoletoGroupRule } from '@cnab/group-rule/cnab240/boleto-group-rule'
import { Cnab240LineTypeChecker } from '@cnab/utils/line-type-checker'

export class Cnab240RetornoBoletoGroupRule extends Cnab240BoletoGroupRule {
  isBoletoStart(rawLine: string): boolean {
    return Cnab240LineTypeChecker.isSegmentoT(rawLine)
  }
}
