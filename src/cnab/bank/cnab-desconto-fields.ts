import { CnabFieldClass, optional } from '@cnab/type/cnab-field'
import * as Cnab240BancoDoBrasil from '@cnab/bank/banco-do-brasil/cnab/cnab240/field/remessa/fields'
import * as Cnab400BancoDoBrasil from '@cnab/bank/banco-do-brasil/cnab/cnab400/field/remessa/fields'
import * as Cnab240Bradesco from '@cnab/bank/bradesco/cnab/cnab240/field/remessa/fields'
import * as Cnab240Caixa from '@cnab/bank/caixa/cnab/cnab240/field/remessa/fields'
import * as Cnab240Itau from '@cnab/bank/itau/cnab/cnab240/field/remessa/fields'
import * as Cnab240Santander from '@cnab/bank/santander/cnab/cnab240/field/remessa/fields'
import * as Cnab240Sicoob from '@cnab/bank/sicoob/cnab/cnab240/field/remessa/fields'
import * as Cnab240Sicredi from '@cnab/bank/sicredi/cnab/cnab240/field/remessa/fields'
import * as Cnab400Bradesco from '@cnab/bank/bradesco/cnab/cnab400/field/remessa/fields'
import * as Cnab400Santander from '@cnab/bank/santander/cnab/cnab400/field/remessa/fields'
import * as Cnab400Sicredi from '@cnab/bank/sicredi/cnab/cnab400/field/remessa/fields'

export const CNAB_DESCONTOS_2_E_3_FIELDS: CnabFieldClass[] = [
  optional(Cnab240BancoDoBrasil.CodigoDeDesconto2BoletoField),
  optional(Cnab240BancoDoBrasil.DataDeDesconto2BoletoField),
  optional(Cnab240BancoDoBrasil.ValorDeDesconto2BoletoField),
  optional(Cnab240BancoDoBrasil.CodigoDeDesconto3BoletoField),
  optional(Cnab240BancoDoBrasil.DataDeDesconto3BoletoField),
  optional(Cnab240BancoDoBrasil.ValorDeDesconto3BoletoField),
  optional(Cnab240Bradesco.CodigoDeDesconto2BoletoField),
  optional(Cnab240Bradesco.DataDeDesconto2BoletoField),
  optional(Cnab240Bradesco.ValorDeDesconto2BoletoField),
  optional(Cnab240Bradesco.CodigoDeDesconto3BoletoField),
  optional(Cnab240Bradesco.DataDeDesconto3BoletoField),
  optional(Cnab240Bradesco.ValorDeDesconto3BoletoField),
  optional(Cnab240Caixa.CodigoDeDesconto2BoletoField),
  optional(Cnab240Caixa.DataDeDesconto2BoletoField),
  optional(Cnab240Caixa.ValorDeDesconto2BoletoField),
  optional(Cnab240Caixa.CodigoDeDesconto3BoletoField),
  optional(Cnab240Caixa.DataDeDesconto3BoletoField),
  optional(Cnab240Caixa.ValorDeDesconto3BoletoField),
  optional(Cnab240Itau.DataDeDesconto2BoletoField),
  optional(Cnab240Itau.ValorDeDesconto2BoletoField),
  optional(Cnab240Itau.DataDeDesconto3BoletoField),
  optional(Cnab240Itau.ValorDeDesconto3BoletoField),
  optional(Cnab240Santander.CodigoDeDesconto2BoletoField),
  optional(Cnab240Santander.DataDeDesconto2BoletoField),
  optional(Cnab240Santander.ValorDeDesconto2BoletoField),
  optional(Cnab240Santander.CodigoDeDesconto3BoletoField),
  optional(Cnab240Santander.DataDeDesconto3BoletoField),
  optional(Cnab240Santander.ValorDeDesconto3BoletoField),
  optional(Cnab240Sicoob.CodigoDeDesconto2BoletoField),
  optional(Cnab240Sicoob.DataDeDesconto2BoletoField),
  optional(Cnab240Sicoob.ValorDeDesconto2BoletoField),
  optional(Cnab240Sicoob.CodigoDeDesconto3BoletoField),
  optional(Cnab240Sicoob.DataDeDesconto3BoletoField),
  optional(Cnab240Sicoob.ValorDeDesconto3BoletoField),
  optional(Cnab240Sicredi.CodigoDeDesconto2BoletoField),
  optional(Cnab240Sicredi.DataDeDesconto2BoletoField),
  optional(Cnab240Sicredi.ValorDeDesconto2BoletoField),
  optional(Cnab240Sicredi.CodigoDeDesconto3BoletoField),
  optional(Cnab240Sicredi.DataDeDesconto3BoletoField),
  optional(Cnab240Sicredi.ValorDeDesconto3BoletoField),
  optional(Cnab400BancoDoBrasil.DataDeDesconto2BoletoField),
  optional(Cnab400BancoDoBrasil.ValorDeDesconto2BoletoField),
  optional(Cnab400BancoDoBrasil.DataDeDesconto3BoletoField),
  optional(Cnab400BancoDoBrasil.ValorDeDesconto3BoletoField),
  optional(Cnab400Bradesco.DataDeDesconto2BoletoField),
  optional(Cnab400Bradesco.ValorDeDesconto2BoletoField),
  optional(Cnab400Bradesco.DataDeDesconto3BoletoField),
  optional(Cnab400Bradesco.ValorDeDesconto3BoletoField),
  optional(Cnab400Santander.DataDeDesconto2BoletoField),
  optional(Cnab400Santander.ValorDeDesconto2BoletoField),
  optional(Cnab400Sicredi.DataDeDesconto2BoletoField),
  optional(Cnab400Sicredi.ValorDeDesconto2BoletoField),
  optional(Cnab400Sicredi.DataDeDesconto3BoletoField),
  optional(Cnab400Sicredi.ValorDeDesconto3BoletoField)
]
