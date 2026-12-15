import * as path from 'path'
import { describe, it, expect } from '@jest/globals'
import { readExampleLines, resPath } from '@test/test-utils'
import { Cnab400BoletoGroupRule } from '@cnab/group-rule/cnab400/boleto-group-rule'

describe('Cnab400BoletoGroupRule', (): void => {
  it.each([
    ['bradesco/cnab400/remessa/bradesco_cnab_400.txt'],
    ['caixa/cnab400/remessa/caixa_cnab_400.REM'],
    ['itau/cnab400/remessa/ITAU_cnab_400.REM'],
    ['santander/cnab400/remessa/santander_cnab_400.REM'],
    ['sicoob/cnab400/remessa/sicoob_cnab_400.REM'],
    ['sicredi/cnab400/remessa/sicredi_cnab_400.REM']
  ])(
    'given doc lines from %s when checking boleto start then marks only detail lines',
    (examplePath: string): void => {
      // Given
      const rawLines = readExampleLines(path.join(resPath(), examplePath))
      const expectedBoletoStarts = rawLines.map((line: string) => line.startsWith('1'))

      // When
      const groupRule = new Cnab400BoletoGroupRule()
      const boletoStarts = rawLines.map((line: string) => groupRule.isBoletoStart(line))

      // Then
      expect(expectedBoletoStarts.some(Boolean)).toBe(true)
      expect(boletoStarts).toEqual(expectedBoletoStarts)
    }
  )

  it('given doc lines with custom record type when checking boleto start then marks only lines of that record type', (): void => {
    // Given
    const examplePath = path.join(resPath(), 'banco-do-brasil/cnab400/remessa/banco_do_brasil_cnab_400.REM')
    const boletoRecordType = '7'
    const rawLines = readExampleLines(examplePath)
    const expectedBoletoStarts = rawLines.map((line: string) => line.startsWith(boletoRecordType))

    // When
    const groupRule = new Cnab400BoletoGroupRule(boletoRecordType)
    const boletoStarts = rawLines.map((line: string) => groupRule.isBoletoStart(line))

    // Then
    expect(expectedBoletoStarts.some(Boolean)).toBe(true)
    expect(boletoStarts).toEqual(expectedBoletoStarts)
  })
})
