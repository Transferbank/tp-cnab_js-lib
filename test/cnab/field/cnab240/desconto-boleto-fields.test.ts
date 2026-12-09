import * as path from 'path'
import assert from 'node:assert'
import { describe, it, expect } from '@jest/globals'
import { findFirstCnab240SegmentLine, readExampleLines, replaceLineRange, resPath } from '@test/test-utils'
import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CnabGenericFieldError } from '@cnab/type/cnab-validation-error'
import { CodigoDeDesconto1BoletoField } from '@cnab/field/cnab240/codigo-de-desconto-1-boleto-field'

class SantanderCodigoDeDesconto1BoletoField extends CodigoDeDesconto1BoletoField {
  static readonly bank = CnabBank.SANTANDER
  static readonly format = CnabFormat.CNAB240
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

  it('given code 0 when validating then reads no desconto code', (): void => {
    // Given
    const field = new SantanderCodigoDeDesconto1BoletoField(replaceLineRange(segmentoP(), [142, 142], '0'), 2)

    // When
    const result = field.validate()

    // Then
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(field.value).toBeNull()
  })
})
