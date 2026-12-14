import { describe, it, expect } from '@jest/globals'
import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CnabTipoDeDesconto } from '@cnab/type/cnab-tipo-de-desconto'
import { getDescontoCodes, getTipoDeDesconto } from '@cnab/bank/cnab-tipo-de-desconto-tables'

describe('getTipoDeDesconto', (): void => {
  it.each([
    ['a layout with codes and the code not informed', CnabBank.BRADESCO, CnabFormat.CNAB240, null, null],
    ['a code in the table', CnabBank.CAIXA, CnabFormat.CNAB240, '5', CnabTipoDeDesconto.PERCENTUAL_POR_ANTECIPACAO_DIA_CORRIDO],
    ['a code outside the table', CnabBank.BANCODOBRASIL, CnabFormat.CNAB240, '4', CnabTipoDeDesconto.OUTRO],
    ['a layout without code', CnabBank.ITAU, CnabFormat.CNAB400, null, CnabTipoDeDesconto.VALOR_FIXO]
  ])('given %s when resolving then returns the expected tipo', (_: string, bank: CnabBank, format: CnabFormat, codigo: string | null, expected: CnabTipoDeDesconto | null): void => {
    // When
    const tipo = getTipoDeDesconto(bank, format, codigo)

    // Then
    expect(tipo).toBe(expected)
  })

  it.each([
    CnabBank.BRADESCO,
    CnabBank.SICOOB,
    CnabBank.SICREDI
  ])('given the cancellation code 7 of %s CNAB 240 when resolving then the code is accepted and returns OUTRO', (bank: CnabBank): void => {
    // When
    const codes = getDescontoCodes(bank, CnabFormat.CNAB240)
    const tipo = getTipoDeDesconto(bank, CnabFormat.CNAB240, '7')

    // Then
    expect(codes).toHaveProperty('7')
    expect(tipo).toBe(CnabTipoDeDesconto.OUTRO)
  })
})
