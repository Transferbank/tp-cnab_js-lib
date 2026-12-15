import { describe, it, expect } from '@jest/globals'
import { cnab240RetornoLineStub } from '@test/test-utils'
import { Cnab240RetornoBoletoGroupRule } from '@cnab/group-rule/cnab240/retorno-boleto-group-rule'

describe('Cnab240RetornoBoletoGroupRule', (): void => {
  it.each([
    ['segment T', cnab240RetornoLineStub('3', 'T'), true],
    ['segment U', cnab240RetornoLineStub('3', 'U'), false],
    ['segment Y', cnab240RetornoLineStub('3', 'Y'), false]
  ])('given a %s line when checking boleto start then returns %s', (_: string, rawLine: string, expectedBoletoStart: boolean): void => {
    // Given
    const groupRule = new Cnab240RetornoBoletoGroupRule()

    // When
    const isBoletoStart = groupRule.isBoletoStart(rawLine)

    // Then
    expect(isBoletoStart).toBe(expectedBoletoStart)
  })

  it.each([
    ['segment U', cnab240RetornoLineStub('3', 'U'), true],
    ['batch header', cnab240RetornoLineStub('1'), false],
    ['batch trailer', cnab240RetornoLineStub('5'), false]
  ])('given a %s line when checking if it belongs to a boleto then returns %s', (_: string, rawLine: string, expectedBoletoLine: boolean): void => {
    // Given
    const groupRule = new Cnab240RetornoBoletoGroupRule()

    // When
    const isBoletoLine = groupRule.isBoletoLine(rawLine)

    // Then
    expect(isBoletoLine).toBe(expectedBoletoLine)
  })
})
