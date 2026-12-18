import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CodigoDeDesconto1BoletoField as Cnab400CodigoDeDesconto1BoletoField } from '@cnab/field/cnab400/remessa/codigo-de-desconto-1-boleto-field'
import { ITAU_DESCONTO_POR_DIA_INSTRUCAO } from '@cnab/bank/cnab-tipo-de-desconto-tables'

export class CodigoDeDesconto1BoletoField extends Cnab400CodigoDeDesconto1BoletoField {
  static readonly bank = CnabBank.ITAU
  static readonly format = CnabFormat.CNAB400
  private readonly PRIMEIRA_INSTRUCAO_RANGE: [number, number] = [157, 158]
  private readonly SEGUNDA_INSTRUCAO_RANGE: [number, number] = [159, 160]
  private readonly WITHOUT_CODIGO = ''
  readonly range: [number, number] = [157, 160]

  protected extractRawValue(): string {
    const primeiraInstrucao = this.extractRange(this.PRIMEIRA_INSTRUCAO_RANGE)
    const segundaInstrucao = this.extractRange(this.SEGUNDA_INSTRUCAO_RANGE)
    const hasDescontoPorDia = primeiraInstrucao === ITAU_DESCONTO_POR_DIA_INSTRUCAO || segundaInstrucao === ITAU_DESCONTO_POR_DIA_INSTRUCAO
    return hasDescontoPorDia ? ITAU_DESCONTO_POR_DIA_INSTRUCAO : this.WITHOUT_CODIGO
  }
}
