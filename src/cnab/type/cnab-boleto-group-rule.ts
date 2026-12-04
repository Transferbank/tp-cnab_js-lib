export abstract class CnabBoletoGroupRule {
  abstract isBoletoStart(rawLine: string): boolean

  isBoletoLine(_rawLine: string): boolean {
    return true
  }
}
