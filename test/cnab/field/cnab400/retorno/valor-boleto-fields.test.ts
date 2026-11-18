import { describe, it, expect } from '@jest/globals'
import { CnabFieldClass } from '@cnab/type/cnab-field'
import { CnabOcorrencia, CnabOcorrenciaTable } from '@cnab/type/cnab-ocorrencia'
import { cnab400RetornoLineStub, replaceLineRange } from '@test/test-utils'
import { ValorTituloBoletoField } from '@cnab/field/cnab400/retorno/valor-titulo-boleto-field'
import { ValorPagoBoletoField } from '@cnab/field/cnab400/retorno/valor-pago-boleto-field'
import { JurosMultaBoletoField } from '@cnab/field/cnab400/retorno/juros-multa-boleto-field'

const OCORRENCIA_TABLE: CnabOcorrenciaTable = {
  [CnabOcorrencia.LIQUIDACAO]: { '06': 'Liquidação' },
  [CnabOcorrencia.BAIXA]: { '09': 'Baixa' }
}

class LiquidacaoOnlyValorPagoBoletoField extends ValorPagoBoletoField {
  protected readonly liquidacaoOnlyTable = OCORRENCIA_TABLE
}

const cases: Array<[string, CnabFieldClass<number>, [number, number]]> = [
  ['ValorTituloBoletoField', ValorTituloBoletoField, [153, 165]],
  ['ValorPagoBoletoField', ValorPagoBoletoField, [254, 266]],
  ['JurosMultaBoletoField', JurosMultaBoletoField, [267, 279]]
]

describe.each(cases)('%s', (_: string, FieldClass: CnabFieldClass<number>, range: [number, number]): void => {
  it('given a filled amount in a detail record when reading then returns it in reais', (): void => {
    // Given
    const amount = '0000000123456'
    const registroDetalhe = replaceLineRange(cnab400RetornoLineStub('1'), range, amount)
    const field = new FieldClass(registroDetalhe, 1)

    // When
    const shouldValidate = field.shouldValidate()
    const result = field.validate()

    // Then
    expect(shouldValidate).toBe(true)
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(field.value).toBe(1234.56)
  })
})

describe('ValorBoletoField', (): void => {
  it('given a header record when checking then does not read the field', (): void => {
    // Given
    const field = new ValorPagoBoletoField(cnab400RetornoLineStub('0'), 1)

    // When
    const shouldValidate = field.shouldValidate()

    // Then
    expect(shouldValidate).toBe(false)
  })
})

describe('ValorPagoBoletoField', (): void => {
  it.each([
    ['06', true],
    ['09', false]
  ])('given the ocorrência %s when the field is read only on liquidação then shouldValidate is %s', (code: string, expected: boolean): void => {
    // Given
    const line = replaceLineRange(cnab400RetornoLineStub('1'), [109, 110], code)

    // When
    const shouldValidate = new LiquidacaoOnlyValorPagoBoletoField(line, 1).shouldValidate()

    // Then
    expect(shouldValidate).toBe(expected)
  })
})
