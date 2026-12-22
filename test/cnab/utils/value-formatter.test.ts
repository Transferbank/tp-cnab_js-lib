import { describe, it, expect } from '@jest/globals'
import { parseDateDDMMAA } from '@cnab/utils/date-parser'
import { formatAlphanumeric, formatDateDDMMAA, formatImpliedDecimal, formatNumericText } from '@cnab/utils/value-formatter'

describe('formatAlphanumeric', (): void => {
  it('given a text with accents when formatting then writes it in uppercase, without accents and padded with blanks', (): void => {
    // When
    const formatted = formatAlphanumeric('São João', 10)

    // Then
    expect(formatted).toBe('SAO JOAO  ')
  })

  it.each([
    ['longer than the field', 'RUA DAS FLORES 123'],
    ['with a line break', 'RUA A\nB'],
    ['with a character outside Latin-1', 'VALOR €']
  ])('given a text %s when formatting then refuses it', (_: string, value: string): void => {
    // When
    const format = (): string => formatAlphanumeric(value, 10)

    // Then
    expect(format).toThrow(RangeError)
  })
})

describe('formatNumericText', (): void => {
  it('given a number kept as text when formatting then pads it with leading zeros', (): void => {
    // When
    const formatted = formatNumericText('0123', 6)

    // Then
    expect(formatted).toBe('000123')
  })

  it.each([
    ['with a letter', '12A'],
    ['longer than the field', '1234567']
  ])('given a text %s when formatting then refuses it', (_: string, value: string): void => {
    // When
    const format = (): string => formatNumericText(value, 6)

    // Then
    expect(format).toThrow(RangeError)
  })
})

describe('formatImpliedDecimal', (): void => {
  it.each([
    ['with cents', 102.5, '0000000010250'],
    ['with floating point noise', 0.1 + 0.2, '0000000000030'],
    ['calculated from other amounts', 7.01 + 2.17 - 8.96, '0000000000022'],
    ['that fills the field', 12345678901.23, '1234567890123']
  ])('given an amount %s when formatting then keeps the cents', (_: string, value: number, expected: string): void => {
    // When
    const formatted = formatImpliedDecimal(value, 13, 2)

    // Then
    expect(formatted).toBe(expected)
  })

  it.each([
    ['negative', -1],
    ['with more than 2 decimals', 1.005],
    ['longer than the field', 100000000000]
  ])('given an amount %s when formatting then refuses it instead of changing the value', (_: string, value: number): void => {
    // When
    const format = (): string => formatImpliedDecimal(value, 13, 2)

    // Then
    expect(format).toThrow(RangeError)
  })
})

describe('formatDateDDMMAA', (): void => {
  it.each([
    ['030626', new Date(2026, 5, 3)],
    ['010150', new Date(1950, 0, 1)],
    ['311249', new Date(2049, 11, 31)]
  ])('given the date of %s when formatting then the reader gets the same date back', (expected: string, value: Date): void => {
    // When
    const formatted = formatDateDDMMAA(value)
    const readDate = parseDateDDMMAA(formatted)

    // Then
    expect(formatted).toBe(expected)
    expect(readDate).toEqual(value)
  })

  it.each([1949, 2050])('given the year %s, which the reader would take for another century, when formatting then refuses it', (year: number): void => {
    // When
    const format = (): string => formatDateDDMMAA(new Date(year, 0, 1))

    // Then
    expect(format).toThrow(RangeError)
  })
})
