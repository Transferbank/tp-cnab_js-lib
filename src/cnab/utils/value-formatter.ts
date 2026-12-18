import { parseDateDDMMAA } from '@cnab/utils/date-parser'
import { isDigitsOnly } from '@cnab/utils/document-parser'

const ACCENTS_PATTERN = /[\u0300-\u036f]/g
const ROUNDING_NOISE = 1e-6
const WRITABLE_TEXT_PATTERN = /^[\x20-\x7E\xA0-\xFF]*$/

export function formatAlphanumeric(value: string, length: number): string {
  const text = value.normalize('NFD').replace(ACCENTS_PATTERN, '').toUpperCase()
  if (!WRITABLE_TEXT_PATTERN.test(text)) {
    throw new RangeError(`valor "${text}" tem caractere que não pode ser escrito no arquivo`)
  }
  if (text.length > length) {
    throw new RangeError(`valor "${text}" não cabe em ${length} posições`)
  }
  return text.padEnd(length, ' ')
}

export function formatNumericText(value: string, length: number): string {
  if (!isDigitsOnly(value)) {
    throw new RangeError(`valor "${value}" deve ter só dígitos`)
  }
  if (value.length > length) {
    throw new RangeError(`valor "${value}" não cabe em ${length} posições`)
  }
  return value.padStart(length, '0')
}

export function formatImpliedDecimal(value: number, length: number, decimals: number): string {
  if (value < 0) {
    throw new RangeError(`valor ${value} negativo não pode ser escrito`)
  }

  const scale = 10 ** decimals
  const scaled = Math.round(value * scale)
  if (Math.abs(scaled / scale - value) > ROUNDING_NOISE) {
    throw new RangeError(`valor ${value} tem mais de ${decimals} casas decimais`)
  }

  const digits = String(scaled)
  if (!isDigitsOnly(digits) || digits.length > length) {
    throw new RangeError(`valor ${value} não cabe em ${length} posições`)
  }
  return digits.padStart(length, '0')
}

export function formatDateDDMMAA(value: Date): string {
  const year = value.getFullYear()
  const day = String(value.getDate()).padStart(2, '0')
  const month = String(value.getMonth() + 1).padStart(2, '0')
  const formatted = `${day}${month}${String(year).slice(-2)}`
  if (parseDateDDMMAA(formatted)?.getFullYear() !== year) {
    throw new RangeError(`ano ${year} não pode ser escrito com 2 dígitos`)
  }
  return formatted
}

export function writeAtRange(line: string, range: [number, number], text: string): string {
  return line.substring(0, range[0] - 1) + text + line.substring(range[1])
}
