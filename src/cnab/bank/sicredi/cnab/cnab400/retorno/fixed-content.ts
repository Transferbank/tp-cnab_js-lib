import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFileFixedContent } from '@cnab/type/cnab-fixed-content'

export const SICREDI_CNAB400_RETORNO_FIXED_CONTENT: CnabFileFixedContent = {
  header: [
    { range: [1, 19], value: '02RETORNO01COBRANCA' },
    { range: [77, 79], value: CnabBank.toCode(CnabBank.SICREDI) },
    { range: [80, 89], value: 'BANSICREDI' }
  ],
  boleto: [
    { range: [1, 1], value: '1' }
  ],
  trailer: [
    { range: [1, 2], value: '92' },
    { range: [3, 5], value: CnabBank.toCode(CnabBank.SICREDI) }
  ]
}
