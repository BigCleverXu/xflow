import { DataType } from '@/types/model/node'

export function shouldConvertType(currentType: DataType, sourceType: DataType): boolean {
  if (!currentType || !sourceType) return false
  if (currentType === sourceType) return false
  if (sourceType === DataType.ANY) return false
  if (sourceType === DataType.NULL || sourceType === DataType.UNDEFINED) return false

  return true
}

export function getConvertedType(currentType: DataType, sourceType: DataType): DataType | null {
  if (!shouldConvertType(currentType, sourceType)) return null
  return sourceType
}
