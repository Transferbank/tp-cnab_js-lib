import { OcorrenciaCodeBoletoField } from '@cnab/field/ocorrencia-code-boleto-field'
import { Cnab240LineTypeChecker } from '@cnab/utils/line-type-checker'

export class CodigoDeOcorrenciaBoletoField extends OcorrenciaCodeBoletoField {
  readonly range: [number, number] = [16, 17]

  shouldValidate(): boolean {
    return Cnab240LineTypeChecker.isSegmentoT(this.rawLine)
  }
}
