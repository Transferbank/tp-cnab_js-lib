import { OcorrenciaCodeBoletoField } from '@cnab/field/ocorrencia-code-boleto-field'
import { Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'
import { formatAlphanumeric } from '@cnab/utils/value-formatter'

export class CodigoDeOcorrenciaBoletoField extends OcorrenciaCodeBoletoField {
  readonly range: [number, number] = [109, 110]
  protected readonly recordType: string = '1'

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isDetalhe(this.rawLine, this.recordType)
  }

  protected isWritable(value: unknown): value is string {
    return typeof value === 'string'
  }

  protected formatValue(value: string | null, length: number): string {
    return formatAlphanumeric(value ?? '', length)
  }
}
