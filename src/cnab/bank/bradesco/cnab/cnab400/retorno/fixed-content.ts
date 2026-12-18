import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFileFixedContent } from '@cnab/type/cnab-fixed-content'

export const BRADESCO_CNAB400_RETORNO_FIXED_CONTENT: CnabFileFixedContent = {
  header: [
    { range: [1, 19], value: '02RETORNO01COBRANCA' },
    { range: [77, 79], value: CnabBank.toCode(CnabBank.BRADESCO) },
    { range: [80, 87], value: 'BRADESCO' },
    { range: [101, 108], value: '01600000' }
  ],
  boleto: [
    { range: [1, 1], value: '1' }
  ],
  trailer: [
    { range: [1, 4], value: '9201' },
    { range: [5, 7], value: CnabBank.toCode(CnabBank.BRADESCO) }
  ]
}
