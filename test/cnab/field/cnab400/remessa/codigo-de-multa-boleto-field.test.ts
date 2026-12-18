import * as path from 'path'
import assert from 'node:assert'
import { describe, it, expect } from '@jest/globals'
import { findFirstCnab400RecordLine, readExampleLines, replaceLineRange, resPath } from '@test/test-utils'
import { CnabFieldErrorCode } from '@cnab/type/cnab-validation-error'
import { CodigoDeMultaBoletoField } from '@cnab/bank/santander/cnab/cnab400/field/remessa/codigo-de-multa-boleto-field'

describe('CodigoDeMultaBoletoField', (): void => {
  it('given a code outside the bank table when validating then reports the invalid code', (): void => {
    // Given
    const line = findFirstCnab400RecordLine(readExampleLines(path.join(resPath(), 'santander/cnab400/remessa/santander_cnab_400.REM')), '1')
    assert(line != null, 'Linha não encontrada')
    const field = new CodigoDeMultaBoletoField(replaceLineRange(line, [78, 78], '2'), 5)

    // When
    const result = field.validate()

    // Then
    expect(result).toMatchObject({
      isValid: false,
      errors: [
        {
          code: CnabFieldErrorCode.CODE_NOT_IN_TABLE,
          lineNumber: 5,
          fieldKey: 'codigo_de_multa',
          range: [78, 78]
        }
      ]
    })
  })
})
