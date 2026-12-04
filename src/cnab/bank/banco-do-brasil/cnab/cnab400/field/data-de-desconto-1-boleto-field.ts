import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { DataDeDesconto1BoletoField as Cnab400DataDeDesconto1BoletoField } from '@cnab/field/cnab400/data-de-desconto-1-boleto-field'
import { CnabNumberedLine } from '@cnab/type/cnab-field'
import { CnabValidationResult } from '@cnab/type/cnab-validation-result'
import { EspecieDoTituloBoletoField } from '@cnab/bank/banco-do-brasil/cnab/cnab400/field/especie-do-titulo-boleto-field'

const DESCONTO_COMANDOS = ['01', '31', '33', '34']
const COMANDO_REGISTRO = '01'
const VENDOR_MODALIDADE = '08VDR'
const COMANDO_RANGE: [number, number] = [109, 110]
const MODALIDADE_RANGE: [number, number] = [102, 106]
const ESPECIES_WITHOUT_DESCONTO = ['31', '32']

export class DataDeDesconto1BoletoField extends Cnab400DataDeDesconto1BoletoField {
  static readonly bank = CnabBank.BANCODOBRASIL
  static readonly format = CnabFormat.CNAB400
  protected readonly recordType: string = '7'
  protected readonly noDateValues: string[] = ['777777']

  shouldValidate(): boolean {
    const comando = this.extractRange(COMANDO_RANGE)
    const isVendor = comando == COMANDO_REGISTRO && this.extractRange(MODALIDADE_RANGE) == VENDOR_MODALIDADE
    return super.shouldValidate() && DESCONTO_COMANDOS.includes(comando) && !isVendor
  }

  validateInGroup(lines: CnabNumberedLine[], lineResult: CnabValidationResult): CnabValidationResult {
    const especie = this.readFieldInGroup(lines, EspecieDoTituloBoletoField)
    if (especie != null && ESPECIES_WITHOUT_DESCONTO.includes(especie)) {
      return { isValid: true, errors: [] }
    }
    return lineResult
  }

  readInGroup(lines: CnabNumberedLine[]): Date | null {
    const especie = this.readFieldInGroup(lines, EspecieDoTituloBoletoField)
    if (especie != null && ESPECIES_WITHOUT_DESCONTO.includes(especie)) {
      return null
    }
    return this.value
  }
}
