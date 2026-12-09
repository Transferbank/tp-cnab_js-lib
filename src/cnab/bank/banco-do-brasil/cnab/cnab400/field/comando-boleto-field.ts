import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CnabField } from '@cnab/type/cnab-field'
import { CnabFieldType } from '@cnab/type/cnab-field-type'
import { CnabValidationResult } from '@cnab/type/cnab-validation-result'
import { Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'

export class ComandoBoletoField extends CnabField<string> {
  static readonly fieldType = CnabFieldType.BOLETO
  static readonly bank = CnabBank.BANCODOBRASIL
  static readonly format = CnabFormat.CNAB400
  private readonly DESCONTO_1_COMANDOS = ['01', '31', '33', '34']
  private readonly COMANDO_DE_REGISTRO = '01'
  private readonly VENDOR_MODALIDADE = '08VDR'
  private readonly MODALIDADE_RANGE: [number, number] = [102, 106]
  readonly fieldKey = 'comando'
  readonly range: [number, number] = [109, 110]
  protected readonly recordType: string = '7'

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isDetalhe(this.rawLine, this.recordType)
  }

  hasDesconto1(): boolean {
    const comando = this.value
    if (comando == null || !this.DESCONTO_1_COMANDOS.includes(comando)) {
      return false
    }
    const isVendor = comando == this.COMANDO_DE_REGISTRO && this.extractRange(this.MODALIDADE_RANGE) == this.VENDOR_MODALIDADE
    return !isVendor
  }

  protected performValidation(): CnabValidationResult {
    return { isValid: true, errors: [] }
  }

  protected parseValue(rawValue: string): string {
    return rawValue
  }
}
