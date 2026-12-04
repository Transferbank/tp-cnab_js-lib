import { Cnab, CnabBoleto } from '@cnab/type/cnab'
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
      const groupExtraFields = this.scopedExtraFields(extraFields).filter(
        (field: CnabFieldClass) => field.fieldType === group.fieldType
      )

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
      (field.bank == null || field.bank == this.bank) && (field.format == null || field.format == this.fmt)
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
    const cnab = new Cnab()

    const fields = [
      ...this.boleto.fields,
      ...this.scopedExtraFields(extraFields),
    ]

    const boletoGroups = this.boleto.genLineGroups(rawLines.slice(1, -1), 1)
    for (const group of boletoGroups) {
      const boleto = this.extractBoleto(group, fields)
      if (hasFields(boleto)) {
        cnab.boletos.push(boleto)
      }
    }

    return cnab
  }

  private extractBoleto(group: CnabNumberedLine[], fields: CnabFieldClass[]): CnabBoleto {
    const boleto = new CnabBoleto()
    const groupReadings: CnabField<unknown>[] = []

    for (const { lineNumber, rawLine } of group) {
      for (const fieldType of fields) {
        const field = new fieldType(rawLine, lineNumber)
        if (!field.shouldValidate()) {
          continue
        }

        if (fieldType.resolvesInGroup) {
          groupReadings.push(field)
          continue
        }

        this.mergeFieldValue(boleto, field, field.value)
      }
    }

    for (const field of groupReadings) {
      this.mergeFieldValue(boleto, field, field.readInGroup(group))
    }

    return boleto
  }

  private mergeFieldValue(boleto: CnabBoleto, field: CnabField<unknown>, value: unknown): void {
    if (value != null) {
      boleto.fields[field.fieldKey] = this.handleDuplicatedFields(field, value, boleto.fields[field.fieldKey])
    }
  }

  private handleDuplicatedFields(field: CnabField<unknown>, value: unknown, previousValue: unknown): unknown {
    return previousValue == null ? value : field.handleDuplicatedValue(previousValue)
  }
}

function hasFields(boleto: CnabBoleto): boolean {
  return Object.keys(boleto.fields).length > 0
}
