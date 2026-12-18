import { Cnab, CnabBoleto, CnabHeader, CnabTrailer } from '@cnab/type/cnab'
import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CnabLineSchema } from '@cnab/type/cnab-line-schema'
import { CnabBoletoGroupRule } from '@cnab/type/cnab-boleto-group-rule'
import { CnabValidationResult } from '@cnab/type/cnab-validation-result'
import { CnabField, CnabFieldClass, CnabNumberedLine } from '@cnab/type/cnab-field'
import { CnabFieldType } from '@cnab/type/cnab-field-type'
import { CnabLineValidatorClass } from '@cnab/type/cnab-line-validator'

type CnabLineSchemaConfig = {
  fieldType: CnabFieldType
  fields: CnabFieldClass[]
  validators?: CnabLineValidatorClass[]
}

export class CnabSchema {
  readonly bank: CnabBank
  readonly fmt: CnabFormat
  readonly boletoGroupRule: CnabBoletoGroupRule
  readonly header: CnabLineSchema
  readonly trailer: CnabLineSchema
  readonly boleto: CnabLineSchema

  constructor(config: {
    bank: CnabBank
    fmt: CnabFormat
    boletoGroupRule: CnabBoletoGroupRule
    header: CnabLineSchemaConfig
    trailer: CnabLineSchemaConfig
    boleto: CnabLineSchemaConfig
  }) {
    this.bank = config.bank
    this.fmt = config.fmt
    this.boletoGroupRule = config.boletoGroupRule

    const sharedConfig = {
      bank: this.bank,
      fmt: this.fmt,
      boletoGroupRule: this.boletoGroupRule,
    }

    this.header = CnabLineSchema.create({ ...sharedConfig, ...config.header })
    this.trailer = CnabLineSchema.create({ ...sharedConfig, ...config.trailer })
    this.boleto = CnabLineSchema.create({ ...sharedConfig, ...config.boleto })
  }

  get lineSchemas(): CnabLineSchema[] {
    return [this.header, this.trailer, this.boleto]
  }

  validate(
    rawLines: string[],
    eagerEnabled: boolean,
    extraFields?: CnabFieldClass[]
  ): CnabValidationResult {
    const result: CnabValidationResult = { isValid: true, errors: [] }

    const items: Array<[CnabLineSchema, string[], number]> = [
      [this.header, [rawLines[0]], 0],
      [this.trailer, [rawLines[rawLines.length - 1]], rawLines.length - 1],
      [this.boleto, rawLines.slice(1, -1), 1],
    ]

    for (const [group, lines, firstLine] of items) {
      const groupExtraFields = this.lineExtraFields(group, extraFields)

      const groupResult = group.validate(lines, eagerEnabled, firstLine, groupExtraFields)

      result.isValid = result.isValid && groupResult.isValid
      result.errors.push(...groupResult.errors)

      if (!result.isValid && eagerEnabled) {
        return result
      }
    }

    return result
  }

  private scopedExtraFields(extraFields?: CnabFieldClass[]): CnabFieldClass[] {
    return (extraFields ?? []).filter((field: CnabFieldClass) =>
      (field.bank == null || field.bank === this.bank) && (field.format == null || field.format === this.fmt)
    )
  }

  countBoletos(rawLines: string[]): number {
    let count = 0
    for (let i = 1; i < rawLines.length - 1; i++) {
      if (this.boletoGroupRule.isBoletoStart(rawLines[i])) {
        count++
      }
    }
    return count
  }

  extractCnab(rawLines: string[], extraFields?: CnabFieldClass[]): Cnab {
    const lastLine = rawLines.length - 1
    const headerGroup = [{ lineNumber: 0, rawLine: rawLines[0] }]
    const trailerGroup = [{ lineNumber: lastLine, rawLine: rawLines[lastLine] }]
    const header = new CnabHeader({ fields: this.readFields(headerGroup, this.lineFields(this.header, extraFields)) })
    const trailer = new CnabTrailer({ fields: this.readFields(trailerGroup, this.lineFields(this.trailer, extraFields)) })
    const cnab = new Cnab({ header, trailer })

    const boletoFields = this.lineFields(this.boleto, extraFields)
    const boletoGroups = this.boleto.genLineGroups(rawLines.slice(1, -1), 1)
    for (const group of boletoGroups) {
      const boleto = new CnabBoleto({ fields: this.readFields(group, boletoFields) })
      if (hasFields(boleto)) {
        cnab.boletos.push(boleto)
      }
    }

    return cnab
  }

  private lineExtraFields(lineSchema: CnabLineSchema, extraFields?: CnabFieldClass[]): CnabFieldClass[] {
    return this.scopedExtraFields(extraFields).filter((field: CnabFieldClass) => field.fieldType === lineSchema.fieldType)
  }

  private lineFields(lineSchema: CnabLineSchema, extraFields?: CnabFieldClass[]): CnabFieldClass[] {
    return [...lineSchema.fields, ...this.lineExtraFields(lineSchema, extraFields)]
  }

  private readFields(group: CnabNumberedLine[], fields: CnabFieldClass[]): Record<string, unknown> {
    const values: Record<string, unknown> = {}

    for (const { lineNumber, rawLine } of group) {
      for (const fieldType of fields) {
        const field = new fieldType(rawLine, lineNumber)
        if (!field.shouldValidate()) {
          continue
        }

        this.mergeFieldValue(values, field, field.readInGroup(group))
      }
    }

    return values
  }

  private mergeFieldValue(values: Record<string, unknown>, field: CnabField<unknown>, value: unknown): void {
    if (value != null) {
      values[field.fieldKey] = this.handleDuplicatedFields(field, value, values[field.fieldKey])
    }
  }

  private handleDuplicatedFields(field: CnabField<unknown>, value: unknown, previousValue: unknown): unknown {
    return previousValue == null ? value : field.handleDuplicatedValue(previousValue)
  }
}

function hasFields(boleto: CnabBoleto): boolean {
  return Object.keys(boleto.fields).length > 0
}
