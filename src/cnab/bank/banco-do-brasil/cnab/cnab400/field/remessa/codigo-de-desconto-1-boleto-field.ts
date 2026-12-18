import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CodigoDeDesconto1BoletoField as Cnab400CodigoDeDesconto1BoletoField } from '@cnab/field/cnab400/remessa/codigo-de-desconto-1-boleto-field'
import { CnabNumberedLine } from '@cnab/type/cnab-field'
import { CnabValidationResult } from '@cnab/type/cnab-validation-result'
import { EspecieDoTituloBoletoField } from '@cnab/bank/banco-do-brasil/cnab/cnab400/field/remessa/especie-do-titulo-boleto-field'
import { ComandoBoletoField, DescontoRangeContent } from '@cnab/bank/banco-do-brasil/cnab/cnab400/field/remessa/comando-boleto-field'
import { BANCO_DO_BRASIL_DESCONTO_POR_DIA_CODIGO } from '@cnab/bank/cnab-tipo-de-desconto-tables'

export class CodigoDeDesconto1BoletoField extends Cnab400CodigoDeDesconto1BoletoField {
  static readonly bank = CnabBank.BANCODOBRASIL
  static readonly format = CnabFormat.CNAB400
  private readonly ESPECIES_WITHOUT_DESCONTO = ['31', '32']
  private readonly WITHOUT_CODIGO = ''
  readonly range: [number, number] = [174, 179]
  protected readonly recordType: string = '7'

  shouldValidate(): boolean {
    return super.shouldValidate() && new ComandoBoletoField(this.rawLine, this.lineNumber).descontoRangeContent() === DescontoRangeContent.DESCONTO
  }

  validateInGroup(lines: CnabNumberedLine[], lineResult: CnabValidationResult): CnabValidationResult {
    const especie = this.readFieldInGroup(lines, EspecieDoTituloBoletoField)
    if (especie != null && this.ESPECIES_WITHOUT_DESCONTO.includes(especie)) {
      return { isValid: true, errors: [] }
    }
    return lineResult
  }

  readInGroup(lines: CnabNumberedLine[]): string | null {
    const especie = this.readFieldInGroup(lines, EspecieDoTituloBoletoField)
    if (especie != null && this.ESPECIES_WITHOUT_DESCONTO.includes(especie)) {
      return null
    }
    return this.value
  }

  protected extractRawValue(): string {
    const rawValue = super.extractRawValue()
    return rawValue === BANCO_DO_BRASIL_DESCONTO_POR_DIA_CODIGO ? rawValue : this.WITHOUT_CODIGO
  }
}
