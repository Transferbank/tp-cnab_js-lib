import { describe, it, expect } from '@jest/globals'
import { CnabFieldClass } from '@cnab/type/cnab-field'
import { cnab240RetornoLineStub, getFieldRange, replaceLineRange } from '@test/test-utils'
import { NossoNumeroBoletoField } from '@cnab/field/cnab240/retorno/nosso-numero-boleto-field'
import { SeuNumeroBoletoField } from '@cnab/field/cnab240/retorno/seu-numero-boleto-field'
import { UsoDaEmpresaBoletoField } from '@cnab/field/cnab240/retorno/uso-da-empresa-boleto-field'

const cases: Array<[string, CnabFieldClass<string>, [number, number], string]> = [
  ['NossoNumeroBoletoField', NossoNumeroBoletoField, [38, 57], '00035000000001234501'],
  ['SeuNumeroBoletoField', SeuNumeroBoletoField, [59, 73], 'NF00012345'],
  ['UsoDaEmpresaBoletoField', UsoDaEmpresaBoletoField, [106, 130], 'PED1234-1/3']
]

describe.each(cases)('%s', (_: string, FieldClass: CnabFieldClass<string>, range: [number, number], value: string): void => {
  it('given a detail record when reading the field then returns the identifier as text', (): void => {
    // Given
    const segmentoT = replaceLineRange(cnab240RetornoLineStub('3', 'T'), range, value)
    const field = new FieldClass(segmentoT, 1)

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
    const segmentoT = replaceLineRange(cnab240RetornoLineStub('3', 'T'), range, '00000000000000000000')
    const field = new NossoNumeroBoletoField(segmentoT, 1)

    // When
    const value = field.value

    // Then
    expect(value).toBeNull()
  })

  it('given a header record when reading then ignores the field', (): void => {
    // Given
    const field = new NossoNumeroBoletoField(cnab240RetornoLineStub('3', 'U'), 1)

    // When
    const shouldValidate = field.shouldValidate()

    // Then
    expect(shouldValidate).toBe(false)
  })
})
