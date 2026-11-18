import { describe, it, expect } from '@jest/globals'
import * as path from 'path'
import { CnabFile } from '@cnab/type/cnab-file'
import { CnabOcorrencia } from '@cnab/type/cnab-ocorrencia'
import { CnabFieldType } from '@cnab/type/cnab-field-type'
import { CnabField } from '@cnab/type/cnab-field'
import { CnabValidationResult } from '@cnab/type/cnab-validation-result'
import { getOcorrencia } from '@cnab/bank/cnab-ocorrencia-tables'
import { readExampleLines, replaceLineRange, resPath } from '@test/test-utils'

abstract class AnyLineFieldStub extends CnabField<string> {
  shouldValidate(): boolean {
    return true
  }

  protected performValidation(): CnabValidationResult {
    return { isValid: true, errors: [] }
  }

  protected parseValue(rawValue: string): string {
    return rawValue
  }
}

class NomeDoBancoHeaderFieldStub extends AnyLineFieldStub {
  static readonly fieldType = CnabFieldType.HEADER
  readonly fieldKey = 'nome_do_banco'
  readonly range: [number, number] = [80, 94]
}

class SequencialTrailerFieldStub extends AnyLineFieldStub {
  static readonly fieldType = CnabFieldType.TRAILER
  readonly fieldKey = 'sequencial_do_trailer'
  readonly range: [number, number] = [395, 400]
}

function readFieldByOcorrencia(examplePath: string, fieldKey: string): { entradas: unknown[], otherOcorrencias: unknown[] } {
  const cnabFile = CnabFile.fromLines(readExampleLines(path.join(resPath(), examplePath)))
  const boletos = cnabFile.read().boletos
  const entradas: unknown[] = []
  const otherOcorrencias: unknown[] = []
  for (const boleto of boletos) {
    const ocorrencia = getOcorrencia(cnabFile.bank, cnabFile.format, boleto.fields.codigo_de_ocorrencia as string)
    const value = boleto.fields[fieldKey] ?? null
    if (ocorrencia == CnabOcorrencia.ENTRADA_CONFIRMADA) {
      entradas.push(value)
    } else {
      otherOcorrencias.push(value)
    }
  }
  return { entradas, otherOcorrencias }
}

describe('cnab-file retorno', (): void => {
  it.each([
    ['bradesco/cnab240/retorno/bradesco_cnab_240.txt', 3],
    ['bradesco/cnab400/retorno/bradesco_cnab_400.RET', 37],
    ['caixa/cnab240/retorno/caixa_cnab_240.txt', 3],
    ['caixa/cnab400/retorno/caixa_cnab_400.RET', 10],
    ['itau/cnab240/retorno/itau_cnab_240.txt', 4],
    ['itau/cnab400/retorno/ITAU_cnab_400.RET', 319],
    ['santander/cnab240/retorno/santander_cnab_240.txt', 3],
    ['santander/cnab400/retorno/santander_cnab_400.RET', 128],
    ['sicredi/cnab240/retorno/sicredi_cnab_240.txt', 3],
    ['sicredi/cnab400/retorno/sicredi_cnab_400.RET', 3],
    ['sicoob/cnab240/retorno/sicoob_cnab_240.txt', 3],
    ['sicoob/cnab400/retorno/sicoob_cnab_400.RET', 10],
    ['banco-do-brasil/cnab240/retorno/banco_do_brasil_cnab_240.txt', 3],
    ['banco-do-brasil/cnab400/retorno/banco_do_brasil_cnab_400.RET', 113]
  ])(
    'given retorno file %s when reading then translates the ocorrência of each boleto',
    (examplePath: string, expectedEntradas: number): void => {
      // Given
      const cnabFile = CnabFile.fromLines(readExampleLines(path.join(resPath(), examplePath)))

      // When
      const boletos = cnabFile.read().boletos
      const countByOcorrencia: Partial<Record<CnabOcorrencia, number>> = {}
      for (const boleto of boletos) {
        const ocorrencia = getOcorrencia(cnabFile.bank, cnabFile.format, boleto.fields.codigo_de_ocorrencia as string)
        countByOcorrencia[ocorrencia] = (countByOcorrencia[ocorrencia] ?? 0) + 1
      }

      // Then
      expect(countByOcorrencia).toEqual({
        [CnabOcorrencia.ENTRADA_CONFIRMADA]: expectedEntradas,
        [CnabOcorrencia.LIQUIDACAO]: 2,
        [CnabOcorrencia.BAIXA]: 1
      })
    }
  )

  it.each([
    ['bradesco/cnab240/retorno/bradesco_cnab_240.txt', [100, 255, null]],
    ['bradesco/cnab400/retorno/bradesco_cnab_400.RET', [21421.98, 2346.27, null]],
    ['caixa/cnab240/retorno/caixa_cnab_240.txt', [1234.5, 2525, null]],
    ['caixa/cnab400/retorno/caixa_cnab_400.RET', [150, 230.5, null]],
    ['itau/cnab400/retorno/ITAU_cnab_400.RET', [6762.31, 6764.56, null]],
    ['santander/cnab240/retorno/santander_cnab_240.txt', [1234.5, 2525, null]],
    ['santander/cnab400/retorno/santander_cnab_400.RET', [368.11, 371.8, null]],
    ['sicredi/cnab240/retorno/sicredi_cnab_240.txt', [1234.5, 2525, null]],
    ['sicredi/cnab400/retorno/sicredi_cnab_400.RET', [375.48, 1275, null]],
    ['sicoob/cnab240/retorno/sicoob_cnab_240.txt', [10000, 2525, null]],
    ['sicoob/cnab400/retorno/sicoob_cnab_400.RET', [150, 232.81, null]],
    ['banco-do-brasil/cnab240/retorno/banco_do_brasil_cnab_240.txt', [1234.5, 252.5, null]],
    ['banco-do-brasil/cnab400/retorno/banco_do_brasil_cnab_400.RET', [2309.66, 8825.14, null]]
  ])(
    'given retorno file %s when reading then returns the valor pago of the liquidações and none for the entradas and the baixa',
    (examplePath: string, expectedValoresPagos: Array<number | null>): void => {
      // When
      const values = readFieldByOcorrencia(examplePath, 'valor_pago')

      // Then
      expect(values.otherOcorrencias).toEqual(expectedValoresPagos)
      expect(new Set(values.entradas)).toEqual(new Set([null]))
    }
  )

  it.each([
    ['bradesco/cnab240/retorno/bradesco_cnab_240.txt', [null, 5, null]],
    ['bradesco/cnab400/retorno/bradesco_cnab_400.RET', [null, 23.23, null]],
    ['caixa/cnab240/retorno/caixa_cnab_240.txt', [null, 25, null]],
    ['itau/cnab400/retorno/ITAU_cnab_400.RET', [null, 2.25, null]],
    ['santander/cnab240/retorno/santander_cnab_240.txt', [null, 25, null]],
    ['santander/cnab400/retorno/santander_cnab_400.RET', [null, 3.68, null]],
    ['sicredi/cnab240/retorno/sicredi_cnab_240.txt', [null, 25, null]],
    ['sicoob/cnab240/retorno/sicoob_cnab_240.txt', [null, 25, null]],
    ['sicoob/cnab400/retorno/sicoob_cnab_400.RET', [null, 2.31, null]],
    ['banco-do-brasil/cnab240/retorno/banco_do_brasil_cnab_240.txt', [null, 2.5, null]],
    ['banco-do-brasil/cnab400/retorno/banco_do_brasil_cnab_400.RET', [null, 87.38, null]]
  ])(
    'given retorno file %s when reading then returns the juros e multa of the liquidações and none for the entradas and the baixa',
    (examplePath: string, expectedJurosMulta: Array<number | null>): void => {
      // When
      const values = readFieldByOcorrencia(examplePath, 'juros_multa')

      // Then
      expect(values.otherOcorrencias).toEqual(expectedJurosMulta)
      expect(new Set(values.entradas)).toEqual(new Set([null]))
    }
  )

  it('given extra header and trailer fields when reading then they are read into the header and trailer without touching the boletos', (): void => {
    // Given
    const cnabFile = CnabFile.fromLines(readExampleLines(path.join(resPath(), 'bradesco/cnab400/retorno/bradesco_cnab_400.RET')))
    const withoutExtras = cnabFile.read()

    // When
    const cnab = cnabFile.read([NomeDoBancoHeaderFieldStub, SequencialTrailerFieldStub])

    // Then
    expect(cnab.header.fields).toEqual({ nome_do_banco: 'BRADESCO' })
    expect(cnab.trailer.fields).toEqual({ sequencial_do_trailer: '000042' })
    expect(cnab.boletos).toEqual(withoutExtras.boletos)
  })

  it.each([
    ['caixa/cnab400/retorno/caixa_cnab_400.RET', [null, 2.31, null], [150, 233.81, null]],
    ['sicredi/cnab400/retorno/sicredi_cnab_400.RET', [7.36, 25, null], [375.48, 1275, null]]
  ])(
    'given retorno file %s with a multa in the last liquidação when reading then returns juros pago and multa paga separately',
    (examplePath: string, expectedJurosPagos: Array<number | null>, expectedValoresPagos: Array<number | null>): void => {
      // Given
      const lines = readExampleLines(path.join(resPath(), examplePath))
      const cnabFile = CnabFile.fromLines(lines)
      let lastLiquidacaoIndex = -1
      for (const [index, line] of lines.entries()) {
        const isDetalhe = line.startsWith('1')
        const ocorrencia = getOcorrencia(cnabFile.bank, cnabFile.format, line.substring(108, 110))
        if (isDetalhe && ocorrencia == CnabOcorrencia.LIQUIDACAO) {
          lastLiquidacaoIndex = index
        }
      }
      lines[lastLiquidacaoIndex] = replaceLineRange(lines[lastLiquidacaoIndex], [280, 292], '0000000000100')

      // When
      const boletos = CnabFile.fromLines(lines).read().boletos
      const jurosPagos: unknown[] = []
      const multasPagas: unknown[] = []
      const valoresPagos: unknown[] = []
      for (const boleto of boletos) {
        const ocorrencia = getOcorrencia(cnabFile.bank, cnabFile.format, boleto.fields.codigo_de_ocorrencia as string)
        if (ocorrencia != CnabOcorrencia.ENTRADA_CONFIRMADA) {
          jurosPagos.push(boleto.fields.juros_pagos ?? null)
          multasPagas.push(boleto.fields.multa_paga ?? null)
          valoresPagos.push(boleto.fields.valor_pago ?? null)
        }
      }

      // Then
      expect(jurosPagos).toEqual(expectedJurosPagos)
      expect(multasPagas).toEqual([null, 1, null])
      expect(valoresPagos).toEqual(expectedValoresPagos)
    }
  )
})
