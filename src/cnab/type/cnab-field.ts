import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CnabFieldType } from '@cnab/type/cnab-field-type'
import { CnabValidationResult } from '@cnab/type/cnab-validation-result'
import {
  CnabFieldErrorCode,
  CnabFieldParseError,
  CnabGenericFieldError
} from '@cnab/type/cnab-validation-error'
import { CnabFieldWriteNotImplementedException } from '@cnab/exception/cnab-exception'
import { writeAtRange } from '@cnab/utils/value-formatter'

export interface CnabNumberedLine {
  lineNumber: number
  rawLine: string
}

export abstract class CnabField<T> {
  static readonly fieldType: CnabFieldType
  static readonly isOptional: boolean = false
  static readonly bank?: CnabBank
  static readonly format?: CnabFormat
  abstract readonly fieldKey: string
  // O range começa a partir de start + 1, seguindo as documentações dos arquivos cnab
  abstract readonly range: [number, number]

  protected readonly rawLine: string
  protected readonly lineNumber: number
  private cachedValue?: T | null

  constructor(rawLine: string, lineNumber: number) {
    this.rawLine = rawLine
    this.lineNumber = lineNumber
  }

  get value(): T | null {
    if (this.cachedValue !== undefined) {
      return this.cachedValue
    }

    // 1. Extrai o valor bruto da linha (sempre string)
    const rawValue = this.extractRawValue()

    // 2. Se vazio (não preenchido no arquivo) -> null
    if (rawValue === '') {
      this.cachedValue = null
    } else {
      // 3. Tem conteúdo -> parseia para o tipo correto
      this.cachedValue = this.parseValue(rawValue)
    }

    return this.cachedValue
  }

  protected extractRawValue(): string {
    return this.extractRange(this.range)
  }

  protected extractRangeFromLine(start: number, end: number): string {
    if (start < 0 || end <= start) {
      throw new RangeError(`extractRangeFromLine: intervalo invalido (start=${start}, end=${end})`)
    }
    return this.rawLine.substring(start, end).trim()
  }

  protected extractRange(range: [number, number]): string {
    return this.extractRangeFromLine(range[0] - 1, range[1])
  }

  validate(): CnabValidationResult {
    const isOptional = (this.constructor as typeof CnabField<T>).isOptional

    let value: T | null
    try {
      value = this.value
    } catch (error) {
      if (error instanceof CnabFieldParseError) {
        return {
          isValid: false,
          errors: [
            new CnabGenericFieldError({
              message: `Campo ${this.fieldKey} com formato inválido: ${error.rawValue}`,
              lineNumber: this.lineNumber,
              fieldKey: this.fieldKey,
              range: this.range,
              code: CnabFieldErrorCode.INVALID_FORMAT
            })
          ]
        }
      }
      throw error
    }

    if (isOptional && value == null) {
      return { isValid: true, errors: [] }
    }
    return this.performValidation()
  }

  validateInGroup(_lines: CnabNumberedLine[], lineResult: CnabValidationResult): CnabValidationResult {
    return lineResult
  }

  readInGroup(_lines: CnabNumberedLine[]): T | null {
    return this.value
  }

  handleDuplicatedValue(_previousValue: unknown): T | null {
    return this.value
  }

  protected readFieldInGroup<V>(lines: CnabNumberedLine[], fieldClass: CnabFieldClass<V>): V | null {
    for (const { lineNumber, rawLine } of lines) {
      const field = new fieldClass(rawLine, lineNumber)

      if (!field.shouldValidate()) {
        continue
      }

      try {
        return field.value
      } catch (error) {
        if (error instanceof CnabFieldParseError) {
          return null
        }
        throw error
      }
    }

    return null
  }

  write(line: string, value: unknown): string {
    if (value != null && !this.isWritable(value)) {
      throw new TypeError(`valor ${String(value)} não é do tipo do campo`)
    }

    const length = this.range[1] - this.range[0] + 1
    return writeAtRange(line, this.range, this.formatValue(value ?? null, length))
  }

  protected isWritable(_value: unknown): _value is T {
    return true
  }

  protected formatValue(_value: T | null, _length: number): string {
    throw new CnabFieldWriteNotImplementedException(this.fieldKey)
  }

  abstract shouldValidate(): boolean
  protected abstract parseValue(rawValue: string): T
  protected abstract performValidation(): CnabValidationResult
}

export interface CnabFieldClass<T = unknown> {
  readonly fieldType: CnabFieldType
  readonly isOptional: boolean
  readonly bank?: CnabBank
  readonly format?: CnabFormat
  new (rawLine: string, lineNumber: number): CnabField<T>
}

export function optional<T>(fieldClass: CnabFieldClass<T>): CnabFieldClass<T> {
  const fieldConstructor: new (rawLine: string, lineNumber: number) => object = fieldClass
  return class extends fieldConstructor {
    static readonly isOptional = true
  } as CnabFieldClass<T>
}
