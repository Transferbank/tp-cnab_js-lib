import { describe, it, expect } from '@jest/globals'
import { CnabFieldClass } from '@cnab/type/cnab-field'
<<<<<<< HEAD
import { cnab400RetornoLineStub, replaceLineRange } from '@test/test-utils'
=======
import { cnab400RetornoLine, replaceLineRange } from '@test/test-utils'
>>>>>>> 111e9f02e (test: arquivo de teste dos campos de identificação do CNAB400 com nome em português)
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
  it('given a header record when reading then ignores the field', (): void => {
    // Given
    const field = new NossoNumeroBoletoField(cnab400RetornoLineStub('0'), 1)

    // When
    const shouldValidate = field.shouldValidate()

    // Then
    expect(shouldValidate).toBe(false)
  })
})
