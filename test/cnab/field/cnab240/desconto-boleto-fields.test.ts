import * as path from 'path'
import assert from 'node:assert'
import { describe, it, expect } from '@jest/globals'
import { findFirstCnab240SegmentLine, readExampleLines, replaceLineRange, resPath } from '@test/test-utils'
import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CnabGenericFieldError } from '@cnab/type/cnab-validation-error'
import { CodigoDeDesconto1BoletoField } from '@cnab/field/cnab240/codigo-de-desconto-1-boleto-field'
import { CodigoDeDesconto2BoletoField } from '@cnab/field/cnab240/codigo-de-desconto-2-boleto-field'
import { CodigoDeDesconto3BoletoField } from '@cnab/field/cnab240/codigo-de-desconto-3-boleto-field'
import { DataDeDesconto2BoletoField } from '@cnab/field/cnab240/data-de-desconto-2-boleto-field'
import { DataDeDesconto3BoletoField } from '@cnab/field/cnab240/data-de-desconto-3-boleto-field'
import { ValorDeDesconto2BoletoField } from '@cnab/field/cnab240/valor-de-desconto-2-boleto-field'
import { ValorDeDesconto3BoletoField } from '@cnab/field/cnab240/valor-de-desconto-3-boleto-field'

class SantanderCodigoDeDesconto1BoletoField extends CodigoDeDesconto1BoletoField {
  static readonly bank = CnabBank.SANTANDER
  static readonly format = CnabFormat.CNAB240
}

class ZeroIsCodeCodigoDeDesconto1BoletoField extends SantanderCodigoDeDesconto1BoletoField {
  protected readonly zeroIsAbsent: boolean = false
}

function exampleLines(): string[] {
  return readExampleLines(path.join(resPath(), 'banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt'))
}

function segmentoP(): string {
  const line = findFirstCnab240SegmentLine(exampleLines(), 'P')
  assert(line != null, 'Linha não encontrada')
  return line
}

function invalidCodeError(codigo: string): CnabGenericFieldError {
  return new CnabGenericFieldError({
    message: `Campo código de desconto inválido: código ${codigo} não existe na tabela do banco`,
    lineNumber: 2,
    fieldKey: 'codigo_de_desconto_1',
    range: [142, 142]
  })
}

describe('desconto fields of CNAB 240', (): void => {
  it('given a code outside the bank table when validating then reports the invalid code', (): void => {
    // Given
    const field = new SantanderCodigoDeDesconto1BoletoField(replaceLineRange(segmentoP(), [142, 142], '5'), 2)

    // When
    const result = field.validate()

    // Then
    expect(result).toEqual({ isValid: false, errors: [invalidCodeError('5')] })
  })

  it('given code 0 in a layout where zero means no desconto when validating then reads no code', (): void => {
    // Given
    const field = new SantanderCodigoDeDesconto1BoletoField(replaceLineRange(segmentoP(), [142, 142], '0'), 2)

    // When
    const result = field.validate()

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(field.value).toBeNull()
  })

  it('given code 0 in a layout where zero is a code when validating then reports the invalid code', (): void => {
    // Given
    const field = new ZeroIsCodeCodigoDeDesconto1BoletoField(replaceLineRange(segmentoP(), [142, 142], '0'), 2)

    // When
    const result = field.validate()

    // Then
    expect(result).toEqual({ isValid: false, errors: [invalidCodeError('0')] })
  })

  it('given a segment R with descontos 2 and 3 when reading then reads each one from its own positions', (): void => {
    // Given
    const segmentoR = findFirstCnab240SegmentLine(exampleLines(), 'R')
    assert(segmentoR != null, 'Linha não encontrada')
    const descontoValues: Array<[[number, number], string]> = [
      [[18, 18], '3'],
      [[19, 26], '10122026'],
      [[27, 41], '000000000001550'],
      [[42, 42], '4'],
      [[43, 50], '12122026'],
      [[51, 65], '000000000000300']
    ]
    const line = descontoValues.reduce((filledLine, [range, value]) => replaceLineRange(filledLine, range, value), segmentoR)

    // When
    const descontos = {
      codigo2: new CodigoDeDesconto2BoletoField(line, 4).value,
      data2: new DataDeDesconto2BoletoField(line, 4).value,
      valor2: new ValorDeDesconto2BoletoField(line, 4).value,
      codigo3: new CodigoDeDesconto3BoletoField(line, 4).value,
      data3: new DataDeDesconto3BoletoField(line, 4).value,
      valor3: new ValorDeDesconto3BoletoField(line, 4).value
    }

    // Then
    expect(descontos).toEqual({
      codigo2: '3',
      data2: new Date(2026, 11, 10),
      valor2: 15.5,
      codigo3: '4',
      data3: new Date(2026, 11, 12),
      valor3: 3
    })
    expect(new ValorDeDesconto2BoletoField(segmentoP(), 2).shouldValidate()).toBe(false)
  })
})
