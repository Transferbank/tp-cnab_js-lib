export enum CnabOcorrencia {
  ENTRADA_CONFIRMADA = 'entrada_confirmada',
  ENTRADA_REJEITADA = 'entrada_rejeitada',
  LIQUIDACAO = 'liquidacao',
  BAIXA = 'baixa',
  ESTORNO = 'estorno',
  PAGAMENTO_PENDENTE = 'pagamento_pendente',
  INSTRUCAO_CONFIRMADA = 'instrucao_confirmada',
  INSTRUCAO_REJEITADA = 'instrucao_rejeitada',
  PROTESTO = 'protesto',
  TARIFA = 'tarifa',
  DDA = 'dda',
  NEGATIVACAO = 'negativacao',
  PIX = 'pix',
  INFORMATIVO = 'informativo',
  OUTRA = 'outra'
}

export type CnabOcorrenciaTable = Partial<Record<CnabOcorrencia, Record<string, string>>>

export interface CnabOcorrenciaMatch {
  ocorrencia: CnabOcorrencia
  description: string
}

export function findOcorrencia(table: CnabOcorrenciaTable, code: string): CnabOcorrenciaMatch | null {
  for (const ocorrencia of Object.values(CnabOcorrencia)) {
    const description = table[ocorrencia]?.[code]
    if (description != null) return { ocorrencia, description }
  }
  return null
}

export function isLiquidacao(table: CnabOcorrenciaTable, code: string): boolean {
  return findOcorrencia(table, code)?.ocorrencia === CnabOcorrencia.LIQUIDACAO
}
