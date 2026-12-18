import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFileFixedContent } from '@cnab/type/cnab-fixed-content'

export const BANCO_DO_BRASIL_CNAB400_RETORNO_FIXED_CONTENT: CnabFileFixedContent = {
  header: [
    { range: [1, 19], value: '02RETORNO01COBRANCA' },
    { range: [41, 46], value: '000000' },
    { range: [77, 79], value: CnabBank.toCode(CnabBank.BANCODOBRASIL) },
    { range: [80, 92], value: 'BANCODOBRASIL' }
  ],
  boleto: [
    { range: [1, 1], value: '7' }
  ],
  trailer: [
    { range: [1, 4], value: '9201' },
    { range: [5, 7], value: CnabBank.toCode(CnabBank.BANCODOBRASIL) }
  ]
}
