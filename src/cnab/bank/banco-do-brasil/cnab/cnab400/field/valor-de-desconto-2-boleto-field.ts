import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { ValorDeDesconto2BoletoField as Cnab400ValorDeDesconto2BoletoField } from '@cnab/field/cnab400/valor-de-desconto-2-boleto-field'
import { Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'
import { CnabNumberedLine } from '@cnab/type/cnab-field'
import { CnabValidationResult } from '@cnab/type/cnab-validation-result'
import { CnabFieldErrorCode, CnabGenericFieldError } from '@cnab/type/cnab-validation-error'
import { EspecieDoTituloBoletoField } from '@cnab/bank/banco-do-brasil/cnab/cnab400/field/especie-do-titulo-boleto-field'
import { ComandoBoletoField } from '@cnab/bank/banco-do-brasil/cnab/cnab400/field/comando-boleto-field'
import { ValorDeDesconto1BoletoField } from '@cnab/bank/banco-do-brasil/cnab/cnab400/field/valor-de-desconto-1-boleto-field'

export class ValorDeDesconto2BoletoField extends Cnab400ValorDeDesconto2BoletoField {
  static readonly bank = CnabBank.BANCODOBRASIL
  static readonly format = CnabFormat.CNAB400
  private readonly ESPECIES_WITHOUT_DESCONTO = ['31', '32']
  readonly range: [number, number] = [10, 26]
  protected readonly recordType: string = '5'

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isRegistro(this.rawLine, this.recordType, '07')
  }

  validateInGroup(lines: CnabNumberedLine[], lineResult: CnabValidationResult): CnabValidationResult {
    const especie = this.readFieldInGroup(lines, EspecieDoTituloBoletoField)
    if (especie != null && this.ESPECIES_WITHOUT_DESCONTO.includes(especie)) {
      return { isValid: true, errors: [] }
    }

    if (!lineResult.isValid || this.value == null || !this.registersBoletoWithDesconto(lines)) {
      return lineResult
    }

    const valorDeDesconto1 = this.readFieldInGroup(lines, ValorDeDesconto1BoletoField)
    return valorDeDesconto1 == null ? this.missingPreviousDescontoResult('primeiro') : lineResult
  }

  readInGroup(lines: CnabNumberedLine[]): number | null {
    const especie = this.readFieldInGroup(lines, EspecieDoTituloBoletoField)
    if (especie != null && this.ESPECIES_WITHOUT_DESCONTO.includes(especie)) {
      return null
    }
    return this.value
  }

  protected registersBoletoWithDesconto(lines: CnabNumberedLine[]): boolean {
    for (const { rawLine, lineNumber } of lines) {
      const comando = new ComandoBoletoField(rawLine, lineNumber)
      if (comando.shouldValidate()) {
        return comando.registersBoletoWithDesconto()
      }
    }
    return false
  }

  protected missingPreviousDescontoResult(previousDescontoLabel: string): CnabValidationResult {
    return {
      isValid: false,
      errors: [
        new CnabGenericFieldError({
          message: `Campo valor de desconto inválido: desconto informado sem o ${previousDescontoLabel} desconto`,
          lineNumber: this.lineNumber,
          fieldKey: this.fieldKey,
          range: this.range,
          code: CnabFieldErrorCode.MISSING_PREVIOUS_DESCONTO
        })
      ]
    }
  }
}
