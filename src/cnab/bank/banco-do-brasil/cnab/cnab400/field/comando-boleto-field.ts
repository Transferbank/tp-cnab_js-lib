import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CnabField } from '@cnab/type/cnab-field'
import { CnabFieldType } from '@cnab/type/cnab-field-type'
import { CnabValidationResult } from '@cnab/type/cnab-validation-result'
import { Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'

const DESCONTO_1_COMANDOS = ['01', '31', '33', '34']
const COMANDO_DE_REGISTRO = '01'
const VENDOR_MODALIDADE = '08VDR'
const MODALIDADE_RANGE: [number, number] = [102, 106]

export class ComandoBoletoField extends CnabField<string> {
  static readonly fieldType = CnabFieldType.BOLETO
  static readonly bank = CnabBank.BANCODOBRASIL
  static readonly format = CnabFormat.CNAB400
  readonly fieldKey = 'comando'
  readonly range: [number, number] = [109, 110]
  protected readonly recordType: string = '7'

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isDetalhe(this.rawLine, this.recordType)
  }

  hasDesconto1(): boolean {
    const comando = this.value
    if (comando == null || !DESCONTO_1_COMANDOS.includes(comando)) {
      return false
    }
    return !(comando == COMANDO_DE_REGISTRO && this.extractRange(MODALIDADE_RANGE) == VENDOR_MODALIDADE)
  }

  protected performValidation(): CnabValidationResult {
    return { isValid: true, errors: [] }
  }

  protected parseValue(rawValue: string): string {
    return rawValue
  }
}
