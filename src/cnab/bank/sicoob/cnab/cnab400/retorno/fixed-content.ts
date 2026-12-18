import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFileFixedContent } from '@cnab/type/cnab-fixed-content'

export const SICOOB_CNAB400_RETORNO_FIXED_CONTENT: CnabFileFixedContent = {
  header: [
    { range: [1, 19], value: '02RETORNO01COBRANÇA' },
    { range: [31, 31], value: '0' },
    { range: [77, 79], value: CnabBank.toCode(CnabBank.SICOOB) },
    { range: [80, 93], value: ' - BANCOOB S/A' }
  ],
  boleto: [
    { range: [1, 1], value: '1' }
  ],
  trailer: [
    { range: [1, 3], value: '902' },
    { range: [4, 6], value: CnabBank.toCode(CnabBank.SICOOB) }
  ]
}
