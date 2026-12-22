import { describe, it, expect } from '@jest/globals'
import { cnab400RetornoLineStub, getFieldRange, replaceLineRange } from '@test/test-utils'
import { CodigoDeOcorrenciaBoletoField } from '@cnab/field/cnab400/retorno/codigo-de-ocorrencia-boleto-field'
import { ValorPagoBoletoField } from '@cnab/bank/itau/cnab/cnab400/field/retorno/valor-pago-boleto-field'

function liquidacaoStub(valorLancado: string, tarifa: string): string {
  const line = replaceLineRange(cnab400RetornoLineStub('1'), getFieldRange(CodigoDeOcorrenciaBoletoField), '06')
  const lineWithValor = replaceLineRange(line, getFieldRange(ValorPagoBoletoField), valorLancado)
  return replaceLineRange(lineWithValor, [176, 188], tarifa)
}

describe('Itaú ValorPagoBoletoField', (): void => {
  it.each([
    ['the valor lançado and the tarifa', '0000000009750', '0000000000250', 100],
    ['only the tarifa', '0000000000000', '0000000000250', null]
  ])('given a liquidação with %s when reading then adds %s and %s into %s', (_: string, valorLancado: string, tarifa: string, expected: number | null): void => {
    // Given
    const field = new ValorPagoBoletoField(liquidacaoStub(valorLancado, tarifa), 1)

    // When
    const shouldValidate = field.shouldValidate()
    const value = field.value

    // Then
    expect(shouldValidate).toBe(true)
    expect(value).toBe(expected)
  })
})
