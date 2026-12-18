import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFileFixedContent } from '@cnab/type/cnab-fixed-content'

export const ITAU_CNAB400_RETORNO_FIXED_CONTENT: CnabFileFixedContent = {
  header: [
    { range: [1, 19], value: '02RETORNO01COBRANCA' },
    { range: [31, 32], value: '00' },
    { range: [77, 79], value: CnabBank.toCode(CnabBank.ITAU) },
    { range: [80, 92], value: 'BANCO ITAU SA' },
    { range: [106, 108], value: 'BPI' }
  ],
  boleto: [
    { range: [1, 1], value: '1' }
  ],
  trailer: [
    { range: [1, 4], value: '9201' },
    { range: [5, 7], value: CnabBank.toCode(CnabBank.ITAU) }
  ]
}
