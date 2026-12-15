import { OcorrenciaCodeBoletoField } from '@cnab/field/ocorrencia-code-boleto-field'
import { Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'

export class CodigoDeOcorrenciaBoletoField extends OcorrenciaCodeBoletoField {
  readonly range: [number, number] = [109, 110]
  protected readonly recordType: string = '1'

  shouldValidate(): boolean {
    return Cnab400LineTypeChecker.isDetalhe(this.rawLine, this.recordType)
  }
}
