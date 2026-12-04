export abstract class CnabBoletoGroupRule {
  abstract check(rawLine: string): boolean

  isGroupStart(rawLine: string): boolean {
    return this.check(rawLine)
  }
}
