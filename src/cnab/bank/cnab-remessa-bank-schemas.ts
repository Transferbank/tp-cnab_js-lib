import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CnabSchema } from '@cnab/type/cnab-schema'
import { CnabFieldType } from '@cnab/type/cnab-field-type'
import { optional } from '@cnab/type/cnab-field'
import { CnabSchemaRegistrationException } from '@cnab/exception/cnab-exception'
import { Cnab400HeaderLineStartValidator, Cnab400TrailerLineStartValidator} from '@cnab/validators/cnab400/cnab400-line-start-validator'
import { Cnab240HeaderRecordTypeValidator, Cnab240TrailerRecordTypeValidator } from '@cnab/validators/cnab240/cnab240-record-type-validator'
import * as Cnab240 from '@cnab/field/cnab240/remessa/fields'
import * as Cnab400 from '@cnab/field/cnab400/remessa/fields'

import * as Cnab400Sicredi from '@cnab/bank/sicredi/cnab/cnab400/field/remessa/fields'
import * as Cnab400Bradesco from '@cnab/bank/bradesco/cnab/cnab400/field/remessa/fields'
import * as Cnab400Caixa from '@cnab/bank/caixa/cnab/cnab400/field/remessa/fields'
import * as Cnab400Sicoob from '@cnab/bank/sicoob/cnab/cnab400/field/remessa/fields'
import * as Cnab240BancoDoBrasil from '@cnab/bank/banco-do-brasil/cnab/cnab240/field/remessa/fields'
import * as Cnab400BancoDoBrasil from '@cnab/bank/banco-do-brasil/cnab/cnab400/field/remessa/fields'
import * as Cnab240Caixa from '@cnab/bank/caixa/cnab/cnab240/field/remessa/fields'
import * as Cnab240Itau from '@cnab/bank/itau/cnab/cnab240/field/remessa/fields'
import * as Cnab240Santander from '@cnab/bank/santander/cnab/cnab240/field/remessa/fields'
import * as Cnab240Sicredi from '@cnab/bank/sicredi/cnab/cnab240/field/remessa/fields'
import * as Cnab400Santander from '@cnab/bank/santander/cnab/cnab400/field/remessa/fields'
import * as Cnab400Itau from '@cnab/bank/itau/cnab/cnab400/field/remessa/fields'
import * as Cnab240Sicoob from '@cnab/bank/sicoob/cnab/cnab240/field/remessa/fields'
import * as Cnab240Bradesco from '@cnab/bank/bradesco/cnab/cnab240/field/remessa/fields'

import { Cnab240BoletoGroupRule } from '@cnab/group-rule/cnab240/boleto-group-rule'
import { Cnab400BoletoGroupRule } from '@cnab/group-rule/cnab400/boleto-group-rule'


function registerCnabSchemas(): CnabSchema[] {
  return [
    // BRADESCO
    new CnabSchema({
      bank: CnabBank.BRADESCO,
      fmt: CnabFormat.CNAB240,
      boletoGroupRule: new Cnab240BoletoGroupRule(),
      header: {
        fieldType: CnabFieldType.HEADER,
        fields: [],
        validators: [Cnab240HeaderRecordTypeValidator],
      },
      trailer: {
        fieldType: CnabFieldType.TRAILER,
        fields: [],
        validators: [Cnab240TrailerRecordTypeValidator],
      },
      boleto: {
        fieldType: CnabFieldType.BOLETO,
        fields: [
          Cnab240.NomeBoletoField(),
          Cnab240.VencimentoBoletoField,
          Cnab240.ValorTituloBoletoField,
          Cnab240.DocumentoSacadoBoletoField,
          Cnab240.EnderecoBoletoField,
          Cnab240.BairroBoletoField,
          Cnab240.CepBoletoField,
          Cnab240.CidadeBoletoField,
          Cnab240.UfBoletoField,
          optional(Cnab240.NossoNumeroBoletoField),
          Cnab240Bradesco.EspecieDoTituloBoletoField,
          optional(Cnab240Bradesco.CodigoDeJurosBoletoField),
          optional(Cnab240Bradesco.JurosBoletoField),
          optional(Cnab240Bradesco.CodigoDeMultaBoletoField),
          optional(Cnab240Bradesco.MultaBoletoField),
          optional(Cnab240Bradesco.CodigoDeDesconto1BoletoField),
          optional(Cnab240Bradesco.DataDeDesconto1BoletoField),
          optional(Cnab240Bradesco.ValorDeDesconto1BoletoField)
        ],
      },
    }),
    new CnabSchema({
      bank: CnabBank.BRADESCO,
      fmt: CnabFormat.CNAB400,
      boletoGroupRule: new Cnab400BoletoGroupRule(),
      header: {
        fieldType: CnabFieldType.HEADER,
        fields: [],
        validators: [Cnab400HeaderLineStartValidator],
      },
      trailer: {
        fieldType: CnabFieldType.TRAILER,
        fields: [],
        validators: [Cnab400TrailerLineStartValidator],
      },
      boleto: {
        fieldType: CnabFieldType.BOLETO,
        fields: [
          Cnab400.NomeBoletoField(),
          Cnab400.VencimentoBoletoField(),
          Cnab400.ValorTituloBoletoField(),
          Cnab400.DocumentoSacadoBoletoField,
          Cnab400.EnderecoBoletoField(),
          Cnab400.CepBoletoField(),
          optional(Cnab400Bradesco.NossoNumeroBoletoField),
          Cnab400Bradesco.EspecieDoTituloBoletoField,
          optional(Cnab400Bradesco.JurosBoletoField),
          optional(Cnab400Bradesco.CodigoDeMultaBoletoField),
          optional(Cnab400Bradesco.MultaBoletoField),
          optional(Cnab400Bradesco.DataDeDesconto1BoletoField),
          optional(Cnab400Bradesco.ValorDeDesconto1BoletoField)
        ],
      },
    }),
    // ITAU
    new CnabSchema({
      bank: CnabBank.ITAU,
      fmt: CnabFormat.CNAB240,
      boletoGroupRule: new Cnab240BoletoGroupRule(),
      header: {
        fieldType: CnabFieldType.HEADER,
        fields: [],
        validators: [Cnab240HeaderRecordTypeValidator],
      },
      trailer: {
        fieldType: CnabFieldType.TRAILER,
        fields: [],
        validators: [Cnab240TrailerRecordTypeValidator],
      },
      boleto: {
        fieldType: CnabFieldType.BOLETO,
        fields: [
          Cnab240.NomeBoletoField(34, 63),
          Cnab240.VencimentoBoletoField,
          Cnab240.ValorTituloBoletoField,
          Cnab240.DocumentoSacadoBoletoField,
          Cnab240.EnderecoBoletoField,
          Cnab240.BairroBoletoField,
          Cnab240.CepBoletoField,
          Cnab240.CidadeBoletoField,
          Cnab240.UfBoletoField,
          optional(Cnab240Itau.NossoNumeroBoletoField),
          Cnab240Itau.EspecieDoTituloBoletoField,
          optional(Cnab240Itau.JurosBoletoField),
          optional(Cnab240Itau.CodigoDeMultaBoletoField),
          optional(Cnab240Itau.MultaBoletoField),
          optional(Cnab240Itau.DataDeDesconto1BoletoField),
          optional(Cnab240Itau.ValorDeDesconto1BoletoField)
        ],
      },
    }),
    new CnabSchema({
      bank: CnabBank.ITAU,
      fmt: CnabFormat.CNAB400,
      boletoGroupRule: new Cnab400BoletoGroupRule(),
      header: {
        fieldType: CnabFieldType.HEADER,
        fields: [],
        validators: [Cnab400HeaderLineStartValidator],
      },
      trailer: {
        fieldType: CnabFieldType.TRAILER,
        fields: [],
        validators: [Cnab400TrailerLineStartValidator],
      },
      boleto: {
        fieldType: CnabFieldType.BOLETO,
        fields: [
          Cnab400.NomeBoletoField(235, 264),
          Cnab400.VencimentoBoletoField(),
          Cnab400.ValorTituloBoletoField(),
          Cnab400.DocumentoSacadoBoletoField,
          Cnab400.EnderecoBoletoField(),
          Cnab400.BairroBoletoField(),
          Cnab400.CepBoletoField(),
          Cnab400.CidadeBoletoField(),
          Cnab400.UfBoletoField(),
          optional(Cnab400.NossoNumeroBoletoField),
          Cnab400Itau.EspecieDoTituloBoletoField,
          optional(Cnab400Itau.JurosBoletoField),
          optional(Cnab400Itau.CodigoDeMultaBoletoField),
          optional(Cnab400Itau.MultaBoletoField),
          optional(Cnab400Itau.CodigoDeDesconto1BoletoField),
          optional(Cnab400Itau.DataDeDesconto1BoletoField),
          optional(Cnab400Itau.ValorDeDesconto1BoletoField)
        ],
      },
    }),
    // SANTANDER
    new CnabSchema({
      bank: CnabBank.SANTANDER,
      fmt: CnabFormat.CNAB240,
      boletoGroupRule: new Cnab240BoletoGroupRule(),
      header: {
        fieldType: CnabFieldType.HEADER,
        fields: [],
        validators: [Cnab240HeaderRecordTypeValidator],
      },
      trailer: {
        fieldType: CnabFieldType.TRAILER,
        fields: [],
        validators: [Cnab240TrailerRecordTypeValidator],
      },
      boleto: {
        fieldType: CnabFieldType.BOLETO,
        fields: [
          Cnab240.NomeBoletoField(),
          Cnab240.VencimentoBoletoField,
          Cnab240.ValorTituloBoletoField,
          Cnab240.DocumentoSacadoBoletoField,
          Cnab240.EnderecoBoletoField,
          Cnab240.BairroBoletoField,
          Cnab240.CepBoletoField,
          Cnab240.CidadeBoletoField,
          Cnab240.UfBoletoField,
          optional(Cnab240Santander.NossoNumeroBoletoField),
          Cnab240Santander.EspecieDoTituloBoletoField,
          optional(Cnab240Santander.CodigoDeJurosBoletoField),
          optional(Cnab240Santander.JurosBoletoField),
          optional(Cnab240Santander.CodigoDeMultaBoletoField),
          optional(Cnab240Santander.MultaBoletoField),
          optional(Cnab240Santander.CodigoDeDesconto1BoletoField),
          optional(Cnab240Santander.DataDeDesconto1BoletoField),
          optional(Cnab240Santander.ValorDeDesconto1BoletoField)
        ],
      },
    }),
    new CnabSchema({
      bank: CnabBank.SANTANDER,
      fmt: CnabFormat.CNAB400,
      boletoGroupRule: new Cnab400BoletoGroupRule(),
      header: {
        fieldType: CnabFieldType.HEADER,
        fields: [],
        validators: [Cnab400HeaderLineStartValidator],
      },
      trailer: {
        fieldType: CnabFieldType.TRAILER,
        fields: [],
        validators: [Cnab400TrailerLineStartValidator],
      },
      boleto: {
        fieldType: CnabFieldType.BOLETO,
        fields: [
          Cnab400.NomeBoletoField(),
          Cnab400.VencimentoBoletoField(),
          Cnab400.ValorTituloBoletoField(),
          Cnab400.DocumentoSacadoBoletoField,
          Cnab400.EnderecoBoletoField(),
          Cnab400.BairroBoletoField(),
          Cnab400.CepBoletoField(),
          Cnab400.CidadeBoletoField(),
          Cnab400.UfBoletoField(),
          optional(Cnab400.NossoNumeroBoletoField),
          Cnab400Santander.EspecieDoTituloBoletoField,
          optional(Cnab400Santander.JurosBoletoField),
          optional(Cnab400Santander.CodigoDeMultaBoletoField),
          optional(Cnab400Santander.MultaBoletoField),
          optional(Cnab400Santander.DataDeDesconto1BoletoField),
          optional(Cnab400Santander.ValorDeDesconto1BoletoField)
        ],
      },
    }),
    // BANCO DO BRASIL
    new CnabSchema({
      bank: CnabBank.BANCODOBRASIL,
      fmt: CnabFormat.CNAB240,
      boletoGroupRule: new Cnab240BoletoGroupRule(),
      header: {
        fieldType: CnabFieldType.HEADER,
        fields: [],
        validators: [Cnab240HeaderRecordTypeValidator],
      },
      trailer: {
        fieldType: CnabFieldType.TRAILER,
        fields: [],
        validators: [Cnab240TrailerRecordTypeValidator],
      },
      boleto: {
        fieldType: CnabFieldType.BOLETO,
        fields: [
          Cnab240.NomeBoletoField(),
          Cnab240.VencimentoBoletoField,
          Cnab240.ValorTituloBoletoField,
          Cnab240BancoDoBrasil.DocumentoSacadoBoletoField,
          Cnab240.EnderecoBoletoField,
          Cnab240BancoDoBrasil.BairroBoletoField,
          Cnab240.CepBoletoField,
          Cnab240.CidadeBoletoField,
          Cnab240.UfBoletoField,
          optional(Cnab240.NossoNumeroBoletoField),
          Cnab240BancoDoBrasil.EspecieDoTituloBoletoField,
          optional(Cnab240BancoDoBrasil.CodigoDeJurosBoletoField),
          optional(Cnab240BancoDoBrasil.JurosBoletoField),
          optional(Cnab240BancoDoBrasil.CodigoDeMultaBoletoField),
          optional(Cnab240BancoDoBrasil.MultaBoletoField),
          optional(Cnab240BancoDoBrasil.CodigoDeDesconto1BoletoField),
          optional(Cnab240BancoDoBrasil.DataDeDesconto1BoletoField),
          optional(Cnab240BancoDoBrasil.ValorDeDesconto1BoletoField)
        ],
      },
    }),
    new CnabSchema({
      bank: CnabBank.BANCODOBRASIL,
      fmt: CnabFormat.CNAB400,
      boletoGroupRule: new Cnab400BoletoGroupRule('7'),
      header: {
        fieldType: CnabFieldType.HEADER,
        fields: [],
        validators: [Cnab400HeaderLineStartValidator],
      },
      trailer: {
        fieldType: CnabFieldType.TRAILER,
        fields: [],
        validators: [Cnab400TrailerLineStartValidator],
      },
      boleto: {
        fieldType: CnabFieldType.BOLETO,
        fields: [
          Cnab400.NomeBoletoField(235, 271, '7'),
          Cnab400.VencimentoBoletoField('7'),
          Cnab400.ValorTituloBoletoField('7'),
          Cnab400BancoDoBrasil.DocumentoSacadoBoletoField,
          Cnab400.EnderecoBoletoField(275, 314, '7'),
          Cnab400.BairroBoletoField(315, 326, '7'),
          Cnab400.CepBoletoField('7'),
          Cnab400.CidadeBoletoField('7'),
          Cnab400.UfBoletoField('7'),
          optional(Cnab400BancoDoBrasil.NossoNumeroBoletoField),
          Cnab400BancoDoBrasil.EspecieDoTituloBoletoField,
          optional(Cnab400BancoDoBrasil.JurosBoletoField),
          optional(Cnab400BancoDoBrasil.CodigoDeMultaBoletoField),
          optional(Cnab400BancoDoBrasil.MultaBoletoField),
          optional(Cnab400BancoDoBrasil.CodigoDeDesconto1BoletoField),
          optional(Cnab400BancoDoBrasil.DataDeDesconto1BoletoField),
          optional(Cnab400BancoDoBrasil.ValorDeDesconto1BoletoField)
        ],
      },
    }),
    // CAIXA
    new CnabSchema({
      bank: CnabBank.CAIXA,
      fmt: CnabFormat.CNAB240,
      boletoGroupRule: new Cnab240BoletoGroupRule(),
      header: {
        fieldType: CnabFieldType.HEADER,
        fields: [],
        validators: [Cnab240HeaderRecordTypeValidator],
      },
      trailer: {
        fieldType: CnabFieldType.TRAILER,
        fields: [],
        validators: [Cnab240TrailerRecordTypeValidator],
      },
      boleto: {
        fieldType: CnabFieldType.BOLETO,
        fields: [
          Cnab240.NomeBoletoField(),
          Cnab240.VencimentoBoletoField,
          Cnab240.ValorTituloBoletoField,
          Cnab240.DocumentoSacadoBoletoField,
          optional(Cnab240.EnderecoBoletoField),// No manual da Caixa CNAB240, as notas G032 a G036
          optional(Cnab240.BairroBoletoField),  //  descrevem endereço, bairro, CEP, cidade e UF do pagador
          optional(Cnab240.CepBoletoField),    //  como opcionais quando a emissão e a entrega do boleto
          optional(Cnab240.CidadeBoletoField), //  são feitas pelo beneficiário.
          optional(Cnab240.UfBoletoField),
          optional(Cnab240Caixa.NossoNumeroBoletoField),
          Cnab240Caixa.EspecieDoTituloBoletoField,
          optional(Cnab240Caixa.CodigoDeJurosBoletoField),
          optional(Cnab240Caixa.JurosBoletoField),
          optional(Cnab240Caixa.CodigoDeMultaBoletoField),
          optional(Cnab240Caixa.MultaBoletoField),
          optional(Cnab240Caixa.CodigoDeDesconto1BoletoField),
          optional(Cnab240Caixa.DataDeDesconto1BoletoField),
          optional(Cnab240Caixa.ValorDeDesconto1BoletoField)
        ],
      },
    }),
    new CnabSchema({
      bank: CnabBank.CAIXA,
      fmt: CnabFormat.CNAB400,
      boletoGroupRule: new Cnab400BoletoGroupRule(),
      header: {
        fieldType: CnabFieldType.HEADER,
        fields: [],
        validators: [Cnab400HeaderLineStartValidator],
      },
      trailer: {
        fieldType: CnabFieldType.TRAILER,
        fields: [],
        validators: [Cnab400TrailerLineStartValidator],
      },
      boleto: {
        fieldType: CnabFieldType.BOLETO,
        fields: [
          Cnab400.NomeBoletoField(),
          Cnab400.VencimentoBoletoField(),
          Cnab400.ValorTituloBoletoField(),
          Cnab400.DocumentoSacadoBoletoField,
          Cnab400.EnderecoBoletoField(),
          Cnab400.BairroBoletoField(),
          Cnab400.CepBoletoField(),
          Cnab400.CidadeBoletoField(),
          Cnab400.UfBoletoField(),
          optional(Cnab400Caixa.NossoNumeroBoletoField),
          Cnab400Caixa.EspecieDoTituloBoletoField,
          optional(Cnab400Caixa.CodigoDeJurosBoletoField),
          optional(Cnab400Caixa.JurosBoletoField),
          optional(Cnab400Caixa.MultaBoletoField),
          optional(Cnab400Caixa.CodigoDeDesconto1BoletoField),
          optional(Cnab400Caixa.DataDeDesconto1BoletoField),
          optional(Cnab400Caixa.ValorDeDesconto1BoletoField)
        ],
      },
    }),
    // SICREDI
    new CnabSchema({
      bank: CnabBank.SICREDI,
      fmt: CnabFormat.CNAB240,
      boletoGroupRule: new Cnab240BoletoGroupRule(),
      header: {
        fieldType: CnabFieldType.HEADER,
        fields: [],
        validators: [Cnab240HeaderRecordTypeValidator],
      },
      trailer: {
        fieldType: CnabFieldType.TRAILER,
        fields: [],
        validators: [Cnab240TrailerRecordTypeValidator],
      },
      boleto: {
        fieldType: CnabFieldType.BOLETO,
        fields: [
          Cnab240.NomeBoletoField(),
          Cnab240.VencimentoBoletoField,
          Cnab240.ValorTituloBoletoField,
          Cnab240.DocumentoSacadoBoletoField,
          Cnab240.EnderecoBoletoField,
          Cnab240.CepBoletoField,
          Cnab240.CidadeBoletoField,
          Cnab240.UfBoletoField,
          optional(Cnab240Sicredi.NossoNumeroBoletoField),
          Cnab240Sicredi.EspecieDoTituloBoletoField,
          optional(Cnab240Sicredi.CodigoDeJurosBoletoField),
          optional(Cnab240Sicredi.JurosBoletoField),
          optional(Cnab240Sicredi.CodigoDeMultaBoletoField),
          optional(Cnab240Sicredi.MultaBoletoField),
          optional(Cnab240Sicredi.CodigoDeDesconto1BoletoField),
          optional(Cnab240Sicredi.DataDeDesconto1BoletoField),
          optional(Cnab240Sicredi.ValorDeDesconto1BoletoField)
        ],
      },
    }),
    new CnabSchema({
      bank: CnabBank.SICREDI,
      fmt: CnabFormat.CNAB400,
      boletoGroupRule: new Cnab400BoletoGroupRule(),
      header: {
        fieldType: CnabFieldType.HEADER,
        fields: [],
        validators: [Cnab400HeaderLineStartValidator],
      },
      trailer: {
        fieldType: CnabFieldType.TRAILER,
        fields: [],
        validators: [Cnab400TrailerLineStartValidator],
      },
      boleto: {
        fieldType: CnabFieldType.BOLETO,
        fields: [
          Cnab400.NomeBoletoField(),
          Cnab400.VencimentoBoletoField(),
          Cnab400.ValorTituloBoletoField(),
          Cnab400Sicredi.DocumentoSacadoBoletoField,
          Cnab400.EnderecoBoletoField(),
          Cnab400.CepBoletoField(),
          optional(Cnab400Sicredi.NossoNumeroBoletoField),
          Cnab400Sicredi.EspecieDoTituloBoletoField,
          optional(Cnab400Sicredi.CodigoDeJurosBoletoField),
          optional(Cnab400Sicredi.JurosBoletoField),
          optional(Cnab400Sicredi.CodigoDeMultaBoletoField),
          optional(Cnab400Sicredi.MultaBoletoField),
          optional(Cnab400Sicredi.CodigoDeDesconto1BoletoField),
          optional(Cnab400Sicredi.DataDeDesconto1BoletoField),
          optional(Cnab400Sicredi.ValorDeDesconto1BoletoField)
        ],
      },
    }),
    // SICOOB
    new CnabSchema({
      bank: CnabBank.SICOOB,
      fmt: CnabFormat.CNAB240,
      boletoGroupRule: new Cnab240BoletoGroupRule(),
      header: {
        fieldType: CnabFieldType.HEADER,
        fields: [],
        validators: [Cnab240HeaderRecordTypeValidator],
      },
      trailer: {
        fieldType: CnabFieldType.TRAILER,
        fields: [],
        validators: [Cnab240TrailerRecordTypeValidator],
      },
      boleto: {
        fieldType: CnabFieldType.BOLETO,
        fields: [
          Cnab240.NomeBoletoField(),
          Cnab240.VencimentoBoletoField,
          Cnab240.ValorTituloBoletoField,
          Cnab240.DocumentoSacadoBoletoField,
          Cnab240.EnderecoBoletoField,
          Cnab240.BairroBoletoField,
          Cnab240.CepBoletoField,
          Cnab240.CidadeBoletoField,
          Cnab240.UfBoletoField,
          optional(Cnab240.NossoNumeroBoletoField),
          Cnab240Sicoob.EspecieDoTituloBoletoField,
          optional(Cnab240Sicoob.CodigoDeJurosBoletoField),
          optional(Cnab240Sicoob.JurosBoletoField),
          optional(Cnab240Sicoob.CodigoDeMultaBoletoField),
          optional(Cnab240Sicoob.MultaBoletoField),
          optional(Cnab240Sicoob.CodigoDeDesconto1BoletoField),
          optional(Cnab240Sicoob.DataDeDesconto1BoletoField),
          optional(Cnab240Sicoob.ValorDeDesconto1BoletoField)
        ],
      },
    }),
    new CnabSchema({
      bank: CnabBank.SICOOB,
      fmt: CnabFormat.CNAB400,
      boletoGroupRule: new Cnab400BoletoGroupRule(),
      header: {
        fieldType: CnabFieldType.HEADER,
        fields: [],
        validators: [Cnab400HeaderLineStartValidator],
      },
      trailer: {
        fieldType: CnabFieldType.TRAILER,
        fields: [],
        validators: [Cnab400TrailerLineStartValidator],
      },
      boleto: {
        fieldType: CnabFieldType.BOLETO,
        fields: [
          Cnab400.NomeBoletoField(),
          Cnab400.VencimentoBoletoField(),
          Cnab400.ValorTituloBoletoField(),
          Cnab400.DocumentoSacadoBoletoField,
          Cnab400.EnderecoBoletoField(275, 311),
          Cnab400.BairroBoletoField(312, 326),
          Cnab400.CepBoletoField(),
          Cnab400.CidadeBoletoField(),
          Cnab400.UfBoletoField(),
          optional(Cnab400Sicoob.NossoNumeroBoletoField),
          Cnab400Sicoob.EspecieDoTituloBoletoField,
          optional(Cnab400Sicoob.JurosBoletoField),
          optional(Cnab400Sicoob.MultaBoletoField),
          optional(Cnab400Sicoob.DataDeDesconto1BoletoField),
          optional(Cnab400Sicoob.ValorDeDesconto1BoletoField)
        ],
      },
    }),
  ]
}

export function indexCnabSchemas(
  schemas: CnabSchema[]
): Record<CnabBank, Record<CnabFormat, CnabSchema>> {
  const keys = schemas.map((schema: CnabSchema): [CnabBank, CnabFormat] => [
    schema.bank,
    schema.fmt,
  ])

  const counts: Record<string, number> = {}
  for (const [bank, fmt] of keys) {
    const key = `${bank}:${fmt}`
    counts[key] = (counts[key] ?? 0) + 1
  }

  const duplicatedKey = Object.entries(counts).find(([, count]: [string, number]) => count > 1)

  if (duplicatedKey != null) {
    const [key] = duplicatedKey
    const [bank, fmt] = key.split(':') as [CnabBank, CnabFormat]
    throw new CnabSchemaRegistrationException(bank, fmt)
  }

  const indexed: Record<string, Record<string, CnabSchema>> = {}
  for (const schema of schemas) {
    if (indexed[schema.bank] == null) {
      indexed[schema.bank] = {}
    }
    indexed[schema.bank][schema.fmt] = schema
  }

  return indexed as Record<CnabBank, Record<CnabFormat, CnabSchema>>
}

export const CNAB_REMESSA_BANK_SCHEMAS: Record<CnabBank, Record<CnabFormat, CnabSchema>> = indexCnabSchemas(registerCnabSchemas())
