import { CnabBank } from '@cnab/type/cnab-bank'
import { CnabFormat } from '@cnab/type/cnab-format'
import { CnabFileType } from '@cnab/type/cnab-file-type'
import { CnabValidationError } from '@cnab/type/cnab-validation-error'

export abstract class CnabException extends Error {
  constructor(message: string) {
    super(message)
    this.name = this.constructor.name
  }
}

export class CnabMinimumLinesNotReachedException extends CnabException {
  constructor() {
    super('Arquivo CNAB inválido: esperado ao menos 3 linhas')
  }
}

export class CnabFormatNotRecognizedException extends CnabException {
  constructor(lineLength: number) {
    super(`Formato CNAB não reconhecido. Primeira linha tem ${lineLength} caracteres. Esperado: 240 ou 400`)
  }
}

export class CnabFileTypeNotRecognizedException extends CnabException {
  constructor(fileTypeCode: string, cnabFormat: CnabFormat) {
    super(`Tipo de arquivo não reconhecido: código ${fileTypeCode} no header do CNAB${cnabFormat}. Esperado: 1 (remessa) ou 2 (retorno)`)
  }
}

export class CnabFileTypeNotSupportedException extends CnabException {
  constructor(fileType: CnabFileType, expectedFileType: CnabFileType) {
    const expected = expectedFileType == CnabFileType.REMESSA
      ? 'lote de criação (arquivo remessa)'
      : 'lote de validação (arquivo retorno)'
    const suggestion = fileType == CnabFileType.RETORNO
      ? 'use CnabRetornoFile (ou openCnabRetornoFile)'
      : 'use CnabFile (ou openCnabFile)'
    super(`Arquivo de ${fileType} não suportado: esperado um ${expected}. Para abri-lo, ${suggestion}`)
  }
}

export class CnabBankCodeNotFoundException extends CnabException {
  constructor(bankCode: string, cnabFormat: CnabFormat) {
    super(`Código do banco não encontrado: ${bankCode} para o CNAB${cnabFormat}`)
  }
}

export class CnabBankSchemaNotFoundException extends CnabException {
  constructor(bank: CnabBank, cnabFormat: CnabFormat) {
    super(`CNAB${cnabFormat} para o banco ${bank} não suportado`)
  }
}

export class CnabGroupRuleNotFoundException extends CnabException {
  constructor(bank: CnabBank, cnabFormat: CnabFormat) {
    super(`Regra de agrupamento não encontrada para banco ${bank} no formato CNAB${cnabFormat}`)
  }
}

export class CnabInvalidFileException extends CnabException {
  readonly errors: CnabValidationError[]

  constructor(errors: CnabValidationError[]) {
    const [firstError] = errors
    super(
      `Arquivo CNAB inválido: ${errors.length} erro(s) encontrado(s). ` +
      `Primeiro erro na linha ${firstError.lineNumber + 1}: ${firstError.message}`
    )
    this.errors = errors
  }
}

export class CnabFieldBankNotConfiguredException extends CnabException {
  constructor(fieldKey: string) {
    super(`Campo ${fieldKey} sem banco ou formato configurado: não é possível validar o código pela tabela do banco`)
  }
}

export class CnabSchemaRegistrationException extends CnabException {
  constructor(bank: CnabBank, cnabFormat: CnabFormat) {
    super(
      `Registro de schemas CNAB inválido: CNAB${cnabFormat} do banco ${bank} registrado mais de uma vez`
    )
  }
}
