import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFileFixedContent } from '@cnab/type/cnab-fixed-content'
import { BANCO_DO_BRASIL_CNAB400_RETORNO_FIXED_CONTENT } from '@cnab/bank/banco-do-brasil/cnab/cnab400/retorno-fixed-content'
import { BRADESCO_CNAB400_RETORNO_FIXED_CONTENT } from '@cnab/bank/bradesco/cnab/cnab400/retorno-fixed-content'
import { CAIXA_CNAB400_RETORNO_FIXED_CONTENT } from '@cnab/bank/caixa/cnab/cnab400/retorno-fixed-content'
import { ITAU_CNAB400_RETORNO_FIXED_CONTENT } from '@cnab/bank/itau/cnab/cnab400/retorno-fixed-content'
import { SANTANDER_CNAB400_RETORNO_FIXED_CONTENT } from '@cnab/bank/santander/cnab/cnab400/retorno-fixed-content'
import { SICOOB_CNAB400_RETORNO_FIXED_CONTENT } from '@cnab/bank/sicoob/cnab/cnab400/retorno-fixed-content'
import { SICREDI_CNAB400_RETORNO_FIXED_CONTENT } from '@cnab/bank/sicredi/cnab/cnab400/retorno-fixed-content'

export const CNAB400_RETORNO_FIXED_CONTENT: Record<CnabBank, CnabFileFixedContent> = {
  [CnabBank.BANCODOBRASIL]: BANCO_DO_BRASIL_CNAB400_RETORNO_FIXED_CONTENT,
  [CnabBank.BRADESCO]: BRADESCO_CNAB400_RETORNO_FIXED_CONTENT,
  [CnabBank.CAIXA]: CAIXA_CNAB400_RETORNO_FIXED_CONTENT,
  [CnabBank.ITAU]: ITAU_CNAB400_RETORNO_FIXED_CONTENT,
  [CnabBank.SANTANDER]: SANTANDER_CNAB400_RETORNO_FIXED_CONTENT,
  [CnabBank.SICOOB]: SICOOB_CNAB400_RETORNO_FIXED_CONTENT,
  [CnabBank.SICREDI]: SICREDI_CNAB400_RETORNO_FIXED_CONTENT
}
