import { describe, it, expect } from '@jest/globals'
import { CnabFieldClass } from '@cnab/type/cnab-field'
import { cnab400RetornoLineStub } from '@test/test-utils'
import { CodigoDeOcorrenciaBoletoField } from '@cnab/field/cnab400/retorno/codigo-de-ocorrencia-boleto-field'
import { DataDeOcorrenciaBoletoField } from '@cnab/field/cnab400/retorno/data-de-ocorrencia-boleto-field'
import { SeuNumeroBoletoField } from '@cnab/field/cnab400/retorno/seu-numero-boleto-field'
import { ValorPagoBoletoField } from '@cnab/field/cnab400/retorno/valor-pago-boleto-field'

const cases: Array<[string, CnabFieldClass, unknown]> = [
  ['a number for a code', CodigoDeOcorrenciaBoletoField, 6],
  ['a number for a text', SeuNumeroBoletoField, 123],
  ['a text for an amount', ValorPagoBoletoField, '102.5'],
  ['NaN for an amount', ValorPagoBoletoField, Number.NaN],
  ['a text for a date', DataDeOcorrenciaBoletoField, '2026-06-03'],
  ['an invalid date', DataDeOcorrenciaBoletoField, new Date(Number.NaN)]
]

describe('write', (): void => {
  it.each(cases)('given %s when writing then refuses it', (_: string, FieldClass: CnabFieldClass, value: unknown): void => {
    // Given
    const registroDetalhe = cnab400RetornoLineStub('1')
    const field = new FieldClass(registroDetalhe, 1)

    // When
    const write = (): string => field.write(registroDetalhe, value)

    // Then
    expect(write).toThrow(TypeError)
  })
})
