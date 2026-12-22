import { ValorPagoBoletoField as Cnab400ValorPagoBoletoField } from '@cnab/field/cnab400/retorno/valor-pago-boleto-field'
import { CodigoDeOcorrenciaBoletoField } from '@cnab/field/cnab400/retorno/codigo-de-ocorrencia-boleto-field'
import { isLiquidacao } from '@cnab/type/cnab-ocorrencia'
import { ITAU_CNAB400_OCORRENCIA_TABLE } from '@cnab/bank/itau/cnab/cnab400/retorno/ocorrencia-table'
import { sumRawAmounts } from '@cnab/utils/value-parser'

const TARIFA_DE_COBRANCA_RANGE: [number, number] = [176, 188]

// Sem confirmação do banco: o manual (2017, p.14) só descreve 254–266 como "valor lançado em conta corrente".
// A soma da tarifa e a leitura só na liquidação seguem o que foi observado em retornos reais do Itaú, numa amostra pequena.
// Fica assim até haver confirmação, porque sem o filtro a baixa seria lida com a tarifa como valor pago.
export class ValorPagoBoletoField extends Cnab400ValorPagoBoletoField {
  shouldValidate(): boolean {
    const codigo = new CodigoDeOcorrenciaBoletoField(this.rawLine, this.lineNumber).value ?? ''
    return super.shouldValidate() && isLiquidacao(ITAU_CNAB400_OCORRENCIA_TABLE, codigo)
  }

  protected extractRawValue(): string {
    const valorLancado = super.extractRawValue()
    if (valorLancado === '') {
      return ''
    }
    return sumRawAmounts([valorLancado, this.extractRange(TARIFA_DE_COBRANCA_RANGE)])
  }
}
