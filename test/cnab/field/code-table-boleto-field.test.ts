import * as path from 'path'
import assert from 'node:assert'
import { describe, it, expect } from '@jest/globals'
import { findFirstCnab240SegmentLine, readExampleLines, resPath } from '@test/test-utils'
import { CnabFieldBankNotConfiguredException } from '@cnab/exception/cnab-exception'
import { CodigoDeJurosBoletoField } from '@cnab/field/cnab240/codigo-de-juros-boleto-field'

describe('CodeTableBoletoField', (): void => {
  it('given the general codigo de juros class without bank when validating then throws a configuration error', (): void => {
    // Given
    const segmentoP = findFirstCnab240SegmentLine(readExampleLines(path.join(resPath(), 'banco-do-brasil/cnab240/banco_do_brasil_cnab_240.txt')), 'P')
    assert(segmentoP != null, 'Linha não encontrada')
    const field = new CodigoDeJurosBoletoField(segmentoP, 2)

    // When
    const validate = (): unknown => field.validate()

    // Then
    expect(validate).toThrow(new CnabFieldBankNotConfiguredException('codigo_de_juros'))
  })
})
