import { describe, it, expect } from '@jest/globals'
import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFile } from '@cnab/type/cnab-file'
import { CnabFileType } from '@cnab/type/cnab-file-type'
import { CnabFixedContent } from '@cnab/type/cnab-fixed-content'
import { CNAB400_RETORNO_FIXED_CONTENT } from '@cnab/bank/retorno/cnab-retorno-fixed-content'
import { writeAtRange } from '@cnab/utils/value-formatter'

const banks: CnabBank[] = [
  CnabBank.BANCODOBRASIL,
  CnabBank.BRADESCO,
  CnabBank.CAIXA,
  CnabBank.ITAU,
  CnabBank.SANTANDER,
  CnabBank.SICOOB,
  CnabBank.SICREDI
]

function lineStub(fixedContent: CnabFixedContent[]): string {
  let line = ' '.repeat(400)
  for (const { range, value } of fixedContent) {
    line = writeAtRange(line, range, value)
  }
  return line
}

describe('cnab-retorno-fixed-content', (): void => {
  it.each(banks)('given only the fixed content of %s when opening the file then it is a retorno of the bank with one boleto', (bank: CnabBank): void => {
    // Given
    const { header, boleto, trailer } = CNAB400_RETORNO_FIXED_CONTENT[bank]
    const lines = [lineStub(header), lineStub(boleto), lineStub(trailer)]

    // When
    const cnabFile = CnabFile.fromLines(lines)
    const lineSizes = lines.map((line: string): number => line.length)

    // Then
    expect(cnabFile.bank).toBe(bank)
    expect(cnabFile.fileType).toBe(CnabFileType.RETORNO)
    expect(cnabFile.boletoCount).toBe(1)
    expect(lineSizes).toEqual([400, 400, 400])
  })
})
