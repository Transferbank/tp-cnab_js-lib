import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CnabField } from '@cnab/type/cnab-field'
import { CnabFieldType } from '@cnab/type/cnab-field-type'
import { CnabValidationResult } from '@cnab/type/cnab-validation-result'
import { Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'

export enum DescontoRangeContent {
  DESCONTO = 'desconto',
  DESCONTO_NAO_CONCEDIDO = 'desconto_nao_concedido',
  BBVENDOR = 'bbvendor',
  MULTA = 'multa',
  PRAZO_LIMITE_DE_RECEBIMENTO = 'prazo_limite_de_recebimento',
  JUROS_DE_MORA = 'juros_de_mora',
  OUTRO = 'outro'
}

export class ComandoBoletoField extends CnabField<string> {
  static readonly fieldType = CnabFieldType.BOLETO
  static readonly bank = CnabBank.BANCODOBRASIL
  static readonly format = CnabFormat.CNAB400
  private readonly CONTENT_BY_COMANDO: Record<string, DescontoRangeContent> = {
    '01': DescontoRangeContent.DESCONTO,
    '31': DescontoRangeContent.DESCONTO,
    '32': DescontoRangeContent.DESCONTO_NAO_CONCEDIDO,
    '33': DescontoRangeContent.DESCONTO,
    '34': DescontoRangeContent.DESCONTO,
    '35': DescontoRangeContent.MULTA,
    '36': DescontoRangeContent.MULTA,
    '38': DescontoRangeContent.PRAZO_LIMITE_DE_RECEBIMENTO,
    '39': DescontoRangeContent.PRAZO_LIMITE_DE_RECEBIMENTO,
    '16': DescontoRangeContent.JUROS_DE_MORA
  }
  private readonly COMANDO_DE_REGISTRO = '01'
  private readonly VENDOR_MODALIDADE = '08VDR'
  private readonly MODALIDADE_RANGE: [number, number] = [102, 106]
  readonly fieldKey = 'comando'
  readonly range: [number, number] = [109, 110]
  protected readonly recordType: string = '7'

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isDetalhe(this.rawLine, this.recordType)
  }

  descontoRangeContent(): DescontoRangeContent {
    const comando = this.value
    if (comando == null) {
      return DescontoRangeContent.OUTRO
    }
    const isVendor = comando === this.COMANDO_DE_REGISTRO && this.extractRange(this.MODALIDADE_RANGE) === this.VENDOR_MODALIDADE
    if (isVendor) {
      return DescontoRangeContent.BBVENDOR
    }
    return this.CONTENT_BY_COMANDO[comando] ?? DescontoRangeContent.OUTRO
  }

  registersBoletoWithDesconto(): boolean {
    return this.value === this.COMANDO_DE_REGISTRO && this.descontoRangeContent() === DescontoRangeContent.DESCONTO
  }

  protected performValidation(): CnabValidationResult {
    return { isValid: true, errors: [] }
  }

  protected parseValue(rawValue: string): string {
    return rawValue
  }
}
