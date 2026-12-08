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
  private static readonly DESCONTO_1_COMANDOS = ['01', '31', '33', '34']
  private static readonly COMANDO_DE_REGISTRO = '01'
  private static readonly VENDOR_MODALIDADE = '08VDR'
  private static readonly MODALIDADE_RANGE: [number, number] = [102, 106]
  readonly fieldKey = 'comando'
  readonly range: [number, number] = [109, 110]
  protected readonly recordType: string = '7'

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isDetalhe(this.rawLine, this.recordType)
  }

  hasDesconto1(): boolean {
    const comando = this.value
    if (comando == null || !ComandoBoletoField.DESCONTO_1_COMANDOS.includes(comando)) {
      return false
    }
    const isVendor = comando == ComandoBoletoField.COMANDO_DE_REGISTRO && this.extractRange(ComandoBoletoField.MODALIDADE_RANGE) == ComandoBoletoField.VENDOR_MODALIDADE
    return !isVendor
  }

  protected performValidation(): CnabValidationResult {
    return { isValid: true, errors: [] }
  }

  protected parseValue(rawValue: string): string {
    return rawValue
  }
}
