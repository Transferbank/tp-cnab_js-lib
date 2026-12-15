import { CodigoDeDesconto1BoletoField } from '@cnab/field/cnab240/remessa/codigo-de-desconto-1-boleto-field'
import { Cnab240LineTypeChecker } from '@cnab/utils/line-type-checker'

export class CodigoDeDesconto2BoletoField extends CodigoDeDesconto1BoletoField {
  readonly fieldKey: string = 'codigo_de_desconto_2'
  readonly range: [number, number] = [18, 18]

  shouldValidate(): boolean {
    return Cnab240LineTypeChecker.isSegmentoR(this.rawLine)
  }
}
