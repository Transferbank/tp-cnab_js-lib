export abstract class CnabBoletoGroupRule {
  abstract isBoletoStart(rawLine: string): boolean

  isGroupStart(rawLine: string): boolean {
    return this.isBoletoStart(rawLine)
  }
}
