import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { DataDeDesconto2BoletoField as Cnab400DataDeDesconto2BoletoField } from '@cnab/field/cnab400/remessa/data-de-desconto-2-boleto-field'
import { Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'
import { CnabNumberedLine } from '@cnab/type/cnab-field'
import { CnabValidationResult } from '@cnab/type/cnab-validation-result'
import { EspecieDoTituloBoletoField } from '@cnab/bank/banco-do-brasil/cnab/cnab400/field/remessa/especie-do-titulo-boleto-field'

export class DataDeDesconto2BoletoField extends Cnab400DataDeDesconto2BoletoField {
  static readonly bank = CnabBank.BANCODOBRASIL
  static readonly format = CnabFormat.CNAB400
  private readonly ESPECIES_WITHOUT_DESCONTO = ['31', '32']
  readonly range: [number, number] = [4, 9]
  protected readonly recordType: string = '5'

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isRegistro(this.rawLine, this.recordType, '07')
  }

  validateInGroup(lines: CnabNumberedLine[], lineResult: CnabValidationResult): CnabValidationResult {
    const especie = this.readFieldInGroup(lines, EspecieDoTituloBoletoField)
    if (especie != null && this.ESPECIES_WITHOUT_DESCONTO.includes(especie)) {
      return { isValid: true, errors: [] }
    }
    return lineResult
  }

  readInGroup(lines: CnabNumberedLine[]): Date | null {
    const especie = this.readFieldInGroup(lines, EspecieDoTituloBoletoField)
    if (especie != null && this.ESPECIES_WITHOUT_DESCONTO.includes(especie)) {
      return null
    }
    return this.value
  }
}
