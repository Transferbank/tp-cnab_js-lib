import { describe, it, expect } from '@jest/globals'
import * as path from 'path'
import { CnabFile } from '@cnab/type/cnab-file'
import { CnabOcorrencia } from '@cnab/type/cnab-ocorrencia'
import { CnabFieldType } from '@cnab/type/cnab-field-type'
import { CnabField } from '@cnab/type/cnab-field'
import { CnabValidationResult } from '@cnab/type/cnab-validation-result'
import { getOcorrencia } from '@cnab/bank/cnab-ocorrencia-tables'
import { readExampleLines, resPath } from '@test/test-utils'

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
    ['caixa/cnab400/retorno/caixa_cnab_400.RET', 'juros_pagos', [null, 2.31, null]],
    ['caixa/cnab400/retorno/caixa_cnab_400.RET', 'multa_paga', [null, 4.61, null]],
    ['sicredi/cnab400/retorno/sicredi_cnab_400.RET', 'juros_pagos', [7.36, 5, null]],
    ['sicredi/cnab400/retorno/sicredi_cnab_400.RET', 'multa_paga', [null, 20, null]]
  ])(
    'given retorno file %s when reading then returns the %s of the liquidações and none for the entradas and the baixa',
    (examplePath: string, fieldKey: string, expectedValues: Array<number | null>): void => {
      // When
      const values = readFieldByOcorrencia(examplePath, fieldKey)

      // Then
      expect(values.otherOcorrencias).toEqual(expectedValues)
      expect(new Set(values.entradas)).toEqual(new Set([null]))
    }
  )

  it.each([
    ['bradesco/cnab240/retorno/bradesco_cnab_240.txt', [new Date(2026, 11, 15), new Date(2026, 11, 22), new Date(2026, 11, 23)]],
    ['bradesco/cnab400/retorno/bradesco_cnab_400.RET', [new Date(2026, 5, 3), new Date(2026, 5, 7), new Date(2026, 5, 8)]],
    ['caixa/cnab240/retorno/caixa_cnab_240.txt', [new Date(2026, 11, 15), new Date(2027, 0, 22), new Date(2027, 0, 25)]],
    ['caixa/cnab400/retorno/caixa_cnab_400.RET', [new Date(2026, 7, 15), new Date(2026, 7, 22), new Date(2026, 7, 23)]],
    ['itau/cnab240/retorno/itau_cnab_240.txt', [new Date(2026, 11, 18), new Date(2026, 11, 20), new Date(2026, 11, 21)]],
    ['itau/cnab400/retorno/ITAU_cnab_400.RET', [new Date(2026, 6, 6), new Date(2026, 6, 7), new Date(2026, 6, 8)]],
    ['santander/cnab240/retorno/santander_cnab_240.txt', [new Date(2026, 11, 15), new Date(2027, 0, 22), new Date(2027, 0, 23)]],
    ['santander/cnab400/retorno/santander_cnab_400.RET', [new Date(2026, 5, 6), new Date(2026, 5, 23), new Date(2026, 5, 24)]],
    ['sicredi/cnab240/retorno/sicredi_cnab_240.txt', [new Date(2026, 11, 15), new Date(2026, 11, 22), new Date(2026, 11, 23)]],
    ['sicredi/cnab400/retorno/sicredi_cnab_400.RET', [new Date(2026, 8, 5), new Date(2026, 8, 9), new Date(2026, 8, 10)]],
    ['sicoob/cnab240/retorno/sicoob_cnab_240.txt', [new Date(2026, 11, 15), new Date(2026, 11, 22), new Date(2026, 11, 23)]],
    ['sicoob/cnab400/retorno/sicoob_cnab_400.RET', [new Date(2026, 7, 15), new Date(2026, 7, 22), new Date(2026, 7, 23)]],
    ['banco-do-brasil/cnab240/retorno/banco_do_brasil_cnab_240.txt', [new Date(2026, 11, 15), new Date(2027, 0, 22), new Date(2027, 0, 25)]],
    ['banco-do-brasil/cnab400/retorno/banco_do_brasil_cnab_400.RET', [new Date(2026, 5, 11), new Date(2026, 5, 13), new Date(2026, 5, 14)]]
  ])(
    'given retorno file %s when reading then returns the data de ocorrência of every ocorrência',
    (examplePath: string, expectedDatas: Date[]): void => {
      // When
      const values = readFieldByOcorrencia(examplePath, 'data_de_ocorrencia')

      // Then
      expect(values.otherOcorrencias).toEqual(expectedDatas)
      expect(values.entradas).not.toContain(null)
    }
  )

  it.each([
    ['bradesco/cnab240/retorno/bradesco_cnab_240.txt', ['NF0000123', 'NF0000124', 'NF0000125']],
    ['bradesco/cnab400/retorno/bradesco_cnab_400.RET', ['NF80673-01', 'NF80386-01', 'NF82759-04']],
    ['caixa/cnab240/retorno/caixa_cnab_240.txt', ['NF00000001', 'NF00000002', 'NF00000003']],
    ['caixa/cnab400/retorno/caixa_cnab_400.RET', ['NF00020000', 'NF00020001', 'NF00020009']],
    ['itau/cnab240/retorno/itau_cnab_240.txt', ['NF0000123', 'NF0000124', 'NF0000126']],
    ['itau/cnab400/retorno/ITAU_cnab_400.RET', ['NF76872-04', 'NF76870-04', 'NF85895-03']],
    ['santander/cnab240/retorno/santander_cnab_240.txt', ['NF00012345', 'NF00012346', 'NF00012347']],
    ['santander/cnab400/retorno/santander_cnab_400.RET', ['9558.02', '9558.03', '10505.04']],
    ['sicredi/cnab240/retorno/sicredi_cnab_240.txt', ['NF00000001', 'NF00000002', 'NF00000003']],
    ['sicredi/cnab400/retorno/sicredi_cnab_400.RET', ['NF00000001', 'NF00000002', 'NF00000003']],
    ['sicoob/cnab240/retorno/sicoob_cnab_240.txt', ['NF00000001', 'NF00000002', 'NF00000003']],
    ['sicoob/cnab400/retorno/sicoob_cnab_400.RET', ['NF00000001', 'NF00000002', 'NF00000010']],
    ['banco-do-brasil/cnab240/retorno/banco_do_brasil_cnab_240.txt', ['NF00012345', 'NF00012346', 'NF00012347']],
    ['banco-do-brasil/cnab400/retorno/banco_do_brasil_cnab_400.RET', ['NF81972-01', 'NF76666-01', 'NF82670-06']]
  ])(
    'given retorno file %s when reading then returns the seu número of every ocorrência',
    (examplePath: string, expectedSeusNumeros: string[]): void => {
      // When
      const values = readFieldByOcorrencia(examplePath, 'seu_numero')

      // Then
      expect(values.otherOcorrencias).toEqual(expectedSeusNumeros)
      expect(values.entradas).not.toContain(null)
    }
  )

  it.each([
    ['bradesco/cnab240/retorno/bradesco_cnab_240.txt', ['000000000NF0000123', '000000000NF0000124', '000000000NF0000125']],
    ['bradesco/cnab400/retorno/bradesco_cnab_400.RET', ['25.156393.01', '25.155366.01', '25.159184.04']],
    ['caixa/cnab240/retorno/caixa_cnab_240.txt', ['NF00000001', 'NF00000002', 'NF00000003']],
    ['caixa/cnab400/retorno/caixa_cnab_400.RET', ['PED2000-1/2', 'PED2001-1/1', 'PED2009-1/2']],
    ['itau/cnab240/retorno/itau_cnab_240.txt', ['PED3000-1/1', 'PED3001-2/4', 'PED3003-3/3']],
    ['itau/cnab400/retorno/ITAU_cnab_400.RET', ['25.150923.04', '25.151082.04', '25.163407.03']],
    ['santander/cnab240/retorno/santander_cnab_240.txt', ['PED4000-1/2', 'PED4001-1/1', 'PED4002-2/3']],
    ['santander/cnab400/retorno/santander_cnab_400.RET', ['30.9558.02', '30.9558.03', '30.10505.04']],
    ['sicredi/cnab240/retorno/sicredi_cnab_240.txt', ['PED7000-1/2', 'PED7001-1/1', 'PED7002-3/3']],
    ['sicoob/cnab240/retorno/sicoob_cnab_240.txt', ['PED5000-1/1', 'PED5001-2/2', 'PED5002-1/3']],
    ['sicoob/cnab400/retorno/sicoob_cnab_400.RET', ['PED6000-1/1', 'PED6001-1/2', 'PED6009-1/2']],
    ['banco-do-brasil/cnab240/retorno/banco_do_brasil_cnab_240.txt', ['PED1234-1/3', 'PED1235-1/1', 'PED1236-2/2']],
    ['banco-do-brasil/cnab400/retorno/banco_do_brasil_cnab_400.RET', ['25.158033.01', '25.848952.01', '25.158974.06']]
  ])(
    'given retorno file %s when reading then returns the uso da empresa of every ocorrência',
    (examplePath: string, expectedUsosDaEmpresa: string[]): void => {
      // When
      const values = readFieldByOcorrencia(examplePath, 'uso_da_empresa')

      // Then
      expect(values.otherOcorrencias).toEqual(expectedUsosDaEmpresa)
      expect(values.entradas).not.toContain(null)
    }
  )

  it.each([
    ['bradesco/cnab240/retorno/bradesco_cnab_240.txt', ['00100000000123450010', '00100000000123450020', '00100000000123450030']],
    ['bradesco/cnab400/retorno/bradesco_cnab_400.RET', ['091000101417', '091000100992', '091000106389']],
    ['caixa/cnab240/retorno/caixa_cnab_240.txt', ['14000000000000001', '14000000000000002', '14000000000000003']],
    ['caixa/cnab400/retorno/caixa_cnab_400.RET', ['01000000000000001', '01000000000000002', '01000000000000010']],
    ['itau/cnab240/retorno/itau_cnab_240.txt', ['109000000017', '109000000025', '109000000041']],
    ['itau/cnab400/retorno/ITAU_cnab_400.RET', ['10377333', '10377332', '10376997']],
    ['santander/cnab240/retorno/santander_cnab_240.txt', ['0000000000019', '0000000000027', '0000000000035']],
    ['santander/cnab400/retorno/santander_cnab_400.RET', ['30074142', '30074134', '30073090']],
    ['sicredi/cnab240/retorno/sicredi_cnab_240.txt', ['26200001000000000000', '26200002000000000000', '26200003000000000000']],
    ['sicredi/cnab400/retorno/sicredi_cnab_400.RET', ['262000001', '262000002', '262000003']],
    ['sicoob/cnab240/retorno/sicoob_cnab_240.txt', ['000000000001013', '000000000001014', '000000000001015']],
    ['sicoob/cnab400/retorno/sicoob_cnab_400.RET', ['000000010014', '000000010022', '000000010103']],
    ['banco-do-brasil/cnab240/retorno/banco_do_brasil_cnab_240.txt', ['00035000000001234501', '00035000000001234502', '00035000000001234503']],
    ['banco-do-brasil/cnab400/retorno/banco_do_brasil_cnab_400.RET', ['90076541000043451', '90076541000039968', '90076541000044623']]
  ])(
    'given retorno file %s when reading then returns the nosso número of the liquidações and of the baixa with its leading zeros',
    (examplePath: string, expectedNossosNumeros: string[]): void => {
      // Given
      const cnabFile = CnabFile.fromLines(readExampleLines(path.join(resPath(), examplePath)))

      // When
      const boletos = cnabFile.read().boletos
      const nossosNumeros: unknown[] = []
      for (const boleto of boletos) {
        const ocorrencia = getOcorrencia(cnabFile.bank, cnabFile.format, boleto.fields.codigo_de_ocorrencia as string)
        if (ocorrencia != CnabOcorrencia.ENTRADA_CONFIRMADA) {
          nossosNumeros.push(boleto.fields.nosso_numero ?? null)
        }
      }

      // Then
      expect(nossosNumeros).toEqual(expectedNossosNumeros)
    }
  )
})
