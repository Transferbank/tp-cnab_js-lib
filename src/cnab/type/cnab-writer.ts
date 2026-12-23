import { Cnab, CnabBoleto } from '@cnab/type/cnab'
import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CnabFileType } from '@cnab/type/cnab-file-type'
import { CnabField, CnabFieldClass } from '@cnab/type/cnab-field'
import { CnabFieldType } from '@cnab/type/cnab-field-type'
import { CnabLineSchema } from '@cnab/type/cnab-line-schema'
import { CnabFixedContent } from '@cnab/type/cnab-fixed-content'
import { CnabFieldErrorCode, CnabGenericFieldError } from '@cnab/type/cnab-validation-error'
import { CNAB_RETORNO_BANK_SCHEMAS } from '@cnab/bank/cnab-retorno-bank-schemas'
import { CNAB400_RETORNO_FIXED_CONTENT } from '@cnab/bank/retorno/cnab-retorno-fixed-content'
import { CNAB_RETORNO_WRITE_EXAMPLES, CnabWriteExample } from '@cnab/bank/retorno/cnab-retorno-write-examples'
import {
  CnabInvalidFileException,
  CnabMinimumLinesNotReachedException,
  CnabWriteNotSupportedException
} from '@cnab/exception/cnab-exception'
import { Cnab400LineSizeValidator } from '@cnab/validators/cnab-line-size-validator'
import { writeAtRange } from '@cnab/utils/value-formatter'
import { formatDateBR } from '@cnab/utils/date-parser'

const CNAB400_SEQUENCIAL_RANGE: [number, number] = [395, 400]

const LINE_NAMES: Record<CnabFieldType, string> = {
  [CnabFieldType.HEADER]: 'header',
  [CnabFieldType.BOLETO]: 'boleto',
  [CnabFieldType.TRAILER]: 'trailer'
}

export class CnabWriter {
  static template(bank: CnabBank, format: CnabFormat, fileType: CnabFileType): string {
    CnabWriter.checkSupported(format, fileType)

    const schema = CNAB_RETORNO_BANK_SCHEMAS[bank][format]
    const emptyLine = CnabWriter.writeLine(schema.boleto, CNAB400_RETORNO_FIXED_CONTENT[bank].boleto, {}, 1)
    const lastIndex = schema.boleto.fields.length - 1
    const fieldLines: string[] = []
    schema.boleto.fields.forEach((fieldClass: CnabFieldClass, index: number): void => {
      const separator = index === lastIndex ? '' : ','
      fieldLines.push(CnabWriter.templateFieldLine(new fieldClass(emptyLine, 1), separator))
    })

    return [
      'const cnab = new Cnab({',
      '  boletos: [',
      '    new CnabBoleto({',
      '      fields: {',
      ...fieldLines,
      '      }',
      '    })',
      '  ]',
      '})'
    ].join('\n')
  }

  static write(cnab: Cnab, bank: CnabBank, format: CnabFormat, fileType: CnabFileType): string[] {
    CnabWriter.checkSupported(format, fileType)
    if (cnab.boletos.length === 0) {
      throw new CnabMinimumLinesNotReachedException()
    }

    const schema = CNAB_RETORNO_BANK_SCHEMAS[bank][format]
    const fixedContent = CNAB400_RETORNO_FIXED_CONTENT[bank]
    const lines: string[] = []

    lines.push(CnabWriter.writeLine(schema.header, fixedContent.header, cnab.header.fields, lines.length))
    for (const boleto of cnab.boletos) {
      lines.push(CnabWriter.writeLine(schema.boleto, fixedContent.boleto, boleto.fields, lines.length))
    }
    lines.push(CnabWriter.writeLine(schema.trailer, fixedContent.trailer, cnab.trailer.fields, lines.length))

    const result = schema.validate(lines, true)
    if (!result.isValid) {
      throw new CnabInvalidFileException(result.errors.slice(0, 1))
    }

    const written = schema.extractCnab(lines)
    CnabWriter.compareLine(schema.header, cnab.header.fields, written.header.fields, lines, 0)
    cnab.boletos.forEach((boleto: CnabBoleto, index: number): void => {
      const writtenFields = written.boletos[index]?.fields ?? {}
      CnabWriter.compareLine(schema.boleto, boleto.fields, writtenFields, lines, index + 1)
    })
    CnabWriter.compareLine(schema.trailer, cnab.trailer.fields, written.trailer.fields, lines, lines.length - 1)

    return lines
  }

  private static compareLine(
    lineSchema: CnabLineSchema,
    informedFields: Record<string, unknown>,
    writtenFields: Record<string, unknown>,
    lines: string[],
    lineNumber: number
  ): void {
    for (const fieldClass of lineSchema.fields) {
      const field = new fieldClass(lines[lineNumber], lineNumber)
      const informed = informedFields[field.fieldKey] ?? null
      const read = writtenFields[field.fieldKey] ?? null
      if (field.write(lines[lineNumber], informed) === field.write(lines[lineNumber], read)) {
        continue
      }
      throw new CnabInvalidFileException([new CnabGenericFieldError({
        message: `Campo ${field.fieldKey} foi informado como ${CnabWriter.describeValue(informed)}, mas é lido do arquivo escrito como ${CnabWriter.describeValue(read)}`,
        lineNumber,
        fieldKey: field.fieldKey,
        range: field.range,
        code: CnabFieldErrorCode.WRITTEN_VALUE_MISMATCH
      })])
    }
  }

  private static describeValue(value: unknown): string {
    if (value == null) {
      return 'vazio'
    }
    if (value instanceof Date) {
      return formatDateBR(value)
    }
    if (typeof value === 'string') {
      return `"${value}"`
    }
    return String(value)
  }

  private static checkSupported(format: CnabFormat, fileType: CnabFileType): void {
    if (format !== CnabFormat.CNAB400 || fileType !== CnabFileType.RETORNO) {
      throw new CnabWriteNotSupportedException(format, fileType)
    }
  }

  private static templateFieldLine(field: CnabField<unknown>, separator: string): string {
    const example = CNAB_RETORNO_WRITE_EXAMPLES[field.fieldKey]
    if (example === undefined) {
      throw new RangeError(`Campo ${field.fieldKey} sem exemplo de escrita`)
    }

    const required = field.shouldValidate() && !field.validate().isValid
    const comment = required ? `${CnabWriter.exampleType(example)}, obrigatório` : CnabWriter.exampleType(example)
    return `        ${field.fieldKey}: ${CnabWriter.exampleCode(example)}${separator} // ${comment}`
  }

  private static exampleType(example: CnabWriteExample): string {
    return example instanceof Date ? 'Date' : typeof example
  }

  private static exampleCode(example: CnabWriteExample): string {
    if (example instanceof Date) {
      return `new Date(${example.getFullYear()}, ${example.getMonth()}, ${example.getDate()})`
    }
    if (typeof example === 'string') {
      return `'${example}'`
    }
    return String(example)
  }

  private static writeLine(
    lineSchema: CnabLineSchema,
    fixedContent: CnabFixedContent[],
    values: Record<string, unknown>,
    lineNumber: number
  ): string {
    let line = ' '.repeat(Cnab400LineSizeValidator.expectedSize)

    for (const { range, value } of fixedContent) {
      line = writeAtRange(line, range, value)
    }

    const fields: Array<CnabField<unknown>> = []
    for (const fieldClass of lineSchema.fields) {
      fields.push(new fieldClass(line, lineNumber))
    }

    CnabWriter.checkKnownKeys(lineSchema, fields, values, lineNumber)

    for (const field of fields) {
      line = CnabWriter.writeField(field, line, values, lineNumber)
    }

    const sequencial = String(lineNumber + 1).padStart(6, '0')
    return writeAtRange(line, CNAB400_SEQUENCIAL_RANGE, sequencial)
  }

  private static checkKnownKeys(
    lineSchema: CnabLineSchema,
    fields: Array<CnabField<unknown>>,
    values: Record<string, unknown>,
    lineNumber: number
  ): void {
    const knownKeys = new Set<string>()
    for (const field of fields) {
      knownKeys.add(field.fieldKey)
    }

    for (const fieldKey of Object.keys(values)) {
      if (knownKeys.has(fieldKey)) {
        continue
      }
      throw new CnabInvalidFileException([new CnabGenericFieldError({
        message: `Campo ${fieldKey} não existe no layout do ${LINE_NAMES[lineSchema.fieldType]}`,
        lineNumber,
        fieldKey,
        range: [1, Cnab400LineSizeValidator.expectedSize],
        code: CnabFieldErrorCode.FIELD_NOT_IN_LAYOUT
      })])
    }
  }

  private static writeField(field: CnabField<unknown>, line: string, values: Record<string, unknown>, lineNumber: number): string {
    const value = values[field.fieldKey] ?? null

    try {
      return field.write(line, value)
    } catch (error) {
      if (!(error instanceof TypeError || error instanceof RangeError)) {
        throw error
      }
      throw new CnabInvalidFileException([new CnabGenericFieldError({
        message: `Campo ${field.fieldKey} não pode ser escrito: ${error.message}`,
        lineNumber,
        fieldKey: field.fieldKey,
        range: field.range,
        code: CnabFieldErrorCode.VALUE_NOT_WRITABLE
      })])
    }
  }
}
