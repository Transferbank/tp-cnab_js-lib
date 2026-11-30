import { CnabFieldClass, optional } from '@cnab/type/cnab-field'
import * as Cnab240BancoDoBrasil from '@cnab/bank/banco-do-brasil/cnab/cnab240/field/fields'
import * as Cnab400BancoDoBrasil from '@cnab/bank/banco-do-brasil/cnab/cnab400/field/fields'

export const CNAB_DESCONTOS_2_E_3_FIELDS: CnabFieldClass[] = [
  optional(Cnab240BancoDoBrasil.CodigoDeDesconto2BoletoField),
  optional(Cnab240BancoDoBrasil.DataDeDesconto2BoletoField),
  optional(Cnab240BancoDoBrasil.ValorDeDesconto2BoletoField),
  optional(Cnab240BancoDoBrasil.CodigoDeDesconto3BoletoField),
  optional(Cnab240BancoDoBrasil.DataDeDesconto3BoletoField),
  optional(Cnab240BancoDoBrasil.ValorDeDesconto3BoletoField),
  optional(Cnab400BancoDoBrasil.DataDeDesconto2BoletoField),
  optional(Cnab400BancoDoBrasil.ValorDeDesconto2BoletoField),
  optional(Cnab400BancoDoBrasil.DataDeDesconto3BoletoField),
  optional(Cnab400BancoDoBrasil.ValorDeDesconto3BoletoField)
]
