import { describe, it, expect } from '@jest/globals'
import { CnabFieldClass } from '@cnab/type/cnab-field'
import { cnab400RetornoLineStub, getFieldRange, replaceLineRange } from '@test/test-utils'
import { UsoDaEmpresaBoletoField } from '@cnab/field/cnab400/retorno/uso-da-empresa-boleto-field'
import { NossoNumeroBoletoField } from '@cnab/field/cnab400/retorno/nosso-numero-boleto-field'
import { SeuNumeroBoletoField } from '@cnab/field/cnab400/retorno/seu-numero-boleto-field'

const cases: Array<[string, CnabFieldClass<string>, [number, number], string]> = [
  ['UsoDaEmpresaBoletoField', UsoDaEmpresaBoletoField, [38, 62], 'PED1234-1/3'],
  ['NossoNumeroBoletoField', NossoNumeroBoletoField, [63, 70], '10377333'],
  ['SeuNumeroBoletoField', SeuNumeroBoletoField, [117, 126], 'NF82697-02']
]

describe.each(cases)('%s', (_: string, FieldClass: CnabFieldClass<string>, range: [number, number], value: string): void => {
  it('given a detail record when reading the field then returns the identifier as text', (): void => {
    // Given
    const registroDetalhe = replaceLineRange(cnab400RetornoLineStub('1'), range, value)
    const field = new FieldClass(registroDetalhe, 1)

    // When
    const shouldValidate = field.shouldValidate()
    const result = field.validate()

    // Then
    expect(shouldValidate).toBe(true)
    expect(result).toEqual({ isValid: true, errors: [] })
    expect(field.value).toBe(value)
  })
})

describe('IdentificacaoBoletoField', (): void => {
  it('given a nosso número filled with zeros when reading then it is absent', (): void => {
    // Given
    const range = getFieldRange(NossoNumeroBoletoField)
    const registroDetalhe = replaceLineRange(cnab400RetornoLineStub('1'), range, '00000000')
    const field = new NossoNumeroBoletoField(registroDetalhe, 1)

    // When
    const value = field.value

    // Then
    expect(value).toBeNull()
  })

  it('given a header record when reading then ignores the field', (): void => {
    // Given
    const field = new NossoNumeroBoletoField(cnab400RetornoLineStub('0'), 1)

    // When
    const shouldValidate = field.shouldValidate()

    // Then
    expect(shouldValidate).toBe(false)
  })

  it('given a text when writing then fills only the range of the field', (): void => {
    // Given
    const registroDetalhe = cnab400RetornoLineStub('1')
    const range = getFieldRange(SeuNumeroBoletoField)
    const field = new SeuNumeroBoletoField(registroDetalhe, 1)

    // When
    const line = field.write(registroDetalhe, 'NF82697-02')

    // Then
    expect(line).toBe(replaceLineRange(registroDetalhe, range, 'NF82697-02'))
  })
})

describe('NossoNumeroBoletoField', (): void => {
  it.each([
    ['shorter than the field', '10014', '00010014'],
    ['absent', null, '        '],
    ['empty', '', '        ']
  ])('given a nosso número %s when writing then pads it with zeros only when it is informed', (_: string, value: string | null, expected: string): void => {
    // Given
    const registroDetalhe = cnab400RetornoLineStub('1')
    const field = new NossoNumeroBoletoField(registroDetalhe, 1)

    // When
    const line = field.write(registroDetalhe, value)

    // Then
    expect(line).toBe(replaceLineRange(registroDetalhe, getFieldRange(NossoNumeroBoletoField), expected))
  })
})
