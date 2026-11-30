import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CodigoDeDesconto1BoletoField as Cnab400CodigoDeDesconto1BoletoField } from '@cnab/field/cnab400/codigo-de-desconto-1-boleto-field'
import { CnabNumberedLine } from '@cnab/type/cnab-field'
import { CnabValidationResult } from '@cnab/type/cnab-validation-result'
import { EspecieDoTituloBoletoField } from '@cnab/bank/banco-do-brasil/cnab/cnab400/field/especie-do-titulo-boleto-field'

const DESCONTO_POR_DIA_CODIGO = '777777'
const DESCONTO_COMANDOS = ['01', '31', '33', '34']
const COMANDO_REGISTRO = '01'
const VENDOR_MODALIDADE = '08VDR'
const COMANDO_RANGE: [number, number] = [109, 110]
const MODALIDADE_RANGE: [number, number] = [102, 106]
const ESPECIES_WITHOUT_DESCONTO = ['31', '32']

export class CodigoDeDesconto1BoletoField extends Cnab400CodigoDeDesconto1BoletoField {
  static readonly bank = CnabBank.BANCODOBRASIL
  static readonly format = CnabFormat.CNAB400
  readonly range: [number, number] = [174, 179]
  protected readonly recordType: string = '7'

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

  readInGroup(lines: CnabNumberedLine[]): string | null {
    const especie = this.readFieldInGroup(lines, EspecieDoTituloBoletoField)
    if (especie != null && ESPECIES_WITHOUT_DESCONTO.includes(especie)) {
      return null
    }
    return this.value
  }

  protected extractRawValue(): string {
    const rawValue = super.extractRawValue()
    return rawValue == DESCONTO_POR_DIA_CODIGO ? rawValue : ''
  }
}
