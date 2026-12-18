export interface CnabFixedContent {
  range: [number, number]
  value: string
}

export interface CnabFileFixedContent {
  header: CnabFixedContent[]
  boleto: CnabFixedContent[]
  trailer: CnabFixedContent[]
}
