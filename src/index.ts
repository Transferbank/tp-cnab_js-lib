import { CnabFile } from '@cnab/type/cnab-file'
import { CnabRetornoFile } from '@cnab/type/cnab-retorno-file'

export async function openCnabFile(file: File): Promise<CnabFile> {
  return CnabFile.open(file)
}

export function openCnabFileFromLines(lines: string[]): CnabFile {
  return CnabFile.fromLines(lines)
}

export async function openCnabRetornoFile(file: File): Promise<CnabRetornoFile> {
  return CnabRetornoFile.open(file)
}

export function openCnabRetornoFileFromLines(lines: string[]): CnabRetornoFile {
  return CnabRetornoFile.fromLines(lines)
}

export { CnabFile, CnabRetornoFile }
export { Cnab, CnabBoleto } from '@cnab/type/cnab'
export { CnabValidationResult } from '@cnab/type/cnab-validation-result'
export { CnabField, CnabFieldClass, CnabNumberedLine, optional } from '@cnab/type/cnab-field'
export { CnabFieldType } from '@cnab/type/cnab-field-type'
export { CnabBank } from '@cnab/type/cnab-bank'
export { CnabFormat } from '@cnab/type/cnab-format'
export { CnabFileType } from '@cnab/type/cnab-file-type'
export { Cnab240LineTypeChecker, Cnab400LineTypeChecker } from '@cnab/utils/line-type-checker'
export { CNAB_EMAIL_FIELDS } from '@cnab/bank/cnab-email-fields'
export { CNAB_TELEFONE_FIELDS } from '@cnab/bank/cnab-telefone-fields'
export {
  CnabException,
  CnabMinimumLinesNotReachedException,
  CnabFormatNotRecognizedException,
  CnabFileTypeNotRecognizedException,
  CnabFileTypeNotSupportedException,
  CnabBankCodeNotFoundException,
  CnabBankSchemaNotFoundException,
  CnabInvalidFileException
} from '@cnab/exception/cnab-exception'
export {
  CnabValidationError,
  CnabFieldErrorCode,
  CnabValidationErrorType,
  CnabLineValidationError,
  CnabFieldValidationError,
  CnabInvalidLineSizeError,
  CnabInvalidLineStartError,
  CnabInvalidRecordTypeError,
  CnabFieldMinLengthError,
  CnabGenericFieldError,
  CnabFieldParseError,
  CnabFieldInvalidNumberError,
  CnabFieldInvalidDateError
} from '@cnab/type/cnab-validation-error'
export {
  CNAB_IDENTIFICATION_FIELDS,
  CNAB_SEU_NUMERO_FIELDS,
  CNAB_USO_DA_EMPRESA_FIELDS
} from '@cnab/bank/cnab-identification-fields'
export { CNAB_PARCELA_FIELDS } from '@cnab/bank/cnab-parcela-fields'
export { CNAB_DATA_DE_JUROS_FIELDS } from '@cnab/bank/cnab-juros-fields'
export { CNAB_DATA_DE_MULTA_FIELDS } from '@cnab/bank/cnab-multa-fields'
export { CNAB_DESCONTOS_2_E_3_FIELDS } from '@cnab/bank/cnab-desconto-fields'
export { CnabTipoDeJuros } from '@cnab/type/cnab-tipo-de-juros'
export { getTipoDeJuros } from '@cnab/bank/cnab-tipo-de-juros-tables'
export { CnabTipoDeMulta } from '@cnab/type/cnab-tipo-de-multa'
export { getTipoDeMulta } from '@cnab/bank/cnab-tipo-de-multa-tables'
export { CnabTipoDeDesconto } from '@cnab/type/cnab-tipo-de-desconto'
export { getTipoDeDesconto } from '@cnab/bank/cnab-tipo-de-desconto-tables'
export { CnabEspecieDoTitulo } from '@cnab/type/cnab-especie-do-titulo'
export { getEspecieDoTitulo } from '@cnab/bank/cnab-especie-do-titulo-tables'
