import { describe, it, expect } from '@jest/globals'
import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CnabFieldType } from '@cnab/type/cnab-field-type'
import { CnabLineSchema } from '@cnab/type/cnab-line-schema'
import { CnabInvalidLineSizeError } from '@cnab/type/cnab-validation-error'
import { Cnab240RemessaBoletoGroupRule } from '@cnab/group-rule/cnab240/remessa-boleto-group-rule'

function cnab240Line(recordType: string, segment: string, label: string): string {
  return `0010001${recordType}00001${segment}${label}`.padEnd(240, ' ')
}

function cnab240SchemaStub(): CnabLineSchema {
  return CnabLineSchema.create({
    bank: CnabBank.BANCODOBRASIL,
    fmt: CnabFormat.CNAB240,
    boletoGroupRule: new Cnab240RemessaBoletoGroupRule(),
    fieldType: CnabFieldType.BOLETO,
    fields: []
  })
}

describe('CnabLineSchema', (): void => {
  it('given a cnab240 file with two lotes when grouping the boletos then the lote header and trailer belong to no boleto', (): void => {
    // Given
    const headerLoteA = cnab240Line('1', ' ', 'HEADER LOTE A')
    const segmentoPBoleto1 = cnab240Line('3', 'P', 'BOLETO 1')
    const segmentoQBoleto1 = cnab240Line('3', 'Q', 'BOLETO 1')
    const trailerLoteA = cnab240Line('5', ' ', 'TRAILER LOTE A')
    const headerLoteB = cnab240Line('1', ' ', 'HEADER LOTE B')
    const segmentoPBoleto2 = cnab240Line('3', 'P', 'BOLETO 2')
    const trailerLoteB = cnab240Line('5', ' ', 'TRAILER LOTE B')
    const lines = [headerLoteA, segmentoPBoleto1, segmentoQBoleto1, trailerLoteA, headerLoteB, segmentoPBoleto2, trailerLoteB]

    // When
    const boletos = [...cnab240SchemaStub().genLineGroups(lines, 0)]

    // Then
    const boletoLines = boletos.map(boleto => boleto.map(line => line.rawLine))
    expect(boletoLines).toEqual([[segmentoPBoleto1, segmentoQBoleto1], [segmentoPBoleto2]])
  })

  it('given a cnab240 lote trailer with 239 positions when validating then reports the line size error', (): void => {
    // Given
    const headerLote = cnab240Line('1', ' ', 'HEADER LOTE')
    const segmentoP = cnab240Line('3', 'P', 'BOLETO 1')
    const trailerLoteWith239Positions = cnab240Line('5', ' ', 'TRAILER LOTE').slice(0, 239)
    const lines = [headerLote, segmentoP, trailerLoteWith239Positions]

    // When
    const result = cnab240SchemaStub().validate(lines, false, 0, [])

    // Then
    expect(result).toEqual({
      isValid: false,
      errors: [new CnabInvalidLineSizeError({ lineNumber: lines.indexOf(trailerLoteWith239Positions), expectedSize: 240, actualSize: 239 })]
    })
  })
})
