import { DataType } from '@/types/model/node'

export function shouldConvertType(currentType: DataType, sourceType: DataType): boolean {
  if (!currentType || !sourceType) return false
  if (currentType === sourceType) return false
  if (sourceType === DataType.ANY) return false
  if (sourceType === DataType.OBJECT || sourceType === DataType.ARRAY) return false
  if (sourceType === DataType.NULL || sourceType === DataType.UNDEFINED) return false

  const basicTypes = [DataType.STRING, DataType.NUMBER, DataType.BOOLEAN]
  return basicTypes.includes(currentType) && basicTypes.includes(sourceType)
}

export function getConvertedType(currentType: DataType, sourceType: DataType): DataType | null {
  if (!shouldConvertType(currentType, sourceType)) return null
  return sourceType
}
