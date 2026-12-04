import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CodigoDeDesconto1BoletoField as Cnab400CodigoDeDesconto1BoletoField } from '@cnab/field/cnab400/codigo-de-desconto-1-boleto-field'

const DESCONTO_POR_DIA_INSTRUCAO = '30'
const PRIMEIRA_INSTRUCAO_RANGE: [number, number] = [157, 158]
const SEGUNDA_INSTRUCAO_RANGE: [number, number] = [159, 160]

export class CodigoDeDesconto1BoletoField extends Cnab400CodigoDeDesconto1BoletoField {
  static readonly bank = CnabBank.ITAU
  static readonly format = CnabFormat.CNAB400
  readonly range: [number, number] = [157, 160]

  protected extractRawValue(): string {
    const primeiraInstrucao = this.extractRange(PRIMEIRA_INSTRUCAO_RANGE)
    const segundaInstrucao = this.extractRange(SEGUNDA_INSTRUCAO_RANGE)
    const hasDescontoPorDia = primeiraInstrucao == DESCONTO_POR_DIA_INSTRUCAO || segundaInstrucao == DESCONTO_POR_DIA_INSTRUCAO
    return hasDescontoPorDia ? DESCONTO_POR_DIA_INSTRUCAO : ''
  }
}
