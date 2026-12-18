import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CnabValidationResult } from '@cnab/type/cnab-validation-result'
import { CnabGenericFieldError } from '@cnab/type/cnab-validation-error'
import { CodeTableBoletoField } from '@cnab/field/code-table-boleto-field'
import { Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'
import { getEspecieCodes } from '@cnab/bank/cnab-especie-do-titulo-tables'

export class EspecieDoTituloBoletoField extends CodeTableBoletoField {
  readonly fieldKey = 'especie_do_titulo'
  readonly range: [number, number] = [148, 149]
  protected readonly recordType: string = '1'
  protected readonly fieldName = 'espécie do título'

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isDetalhe(this.rawLine, this.recordType)
  }

  protected performValidation(): CnabValidationResult {
    if (this.value == null) {
      return {
        isValid: false,
        errors: [
          new CnabGenericFieldError({
            message: 'Campo espécie do título é obrigatório',
            lineNumber: this.lineNumber,
            fieldKey: this.fieldKey,
            range: this.range
          })
        ]
      }
    }
    return super.performValidation()
  }

  protected findCodes(bank: CnabBank, format: CnabFormat): Record<string, unknown> | undefined {
    return getEspecieCodes(bank, format)
  }
}
