import { DataType } from '@/types/model/node'

export function shouldConvertType(
  currentType: DataType,
  sourceType: DataType,
): boolean {
  if (!currentType || !sourceType) return false
  if (currentType === sourceType) return false
  if (sourceType === DataType.ANY) return false
  if (sourceType === DataType.NULL || sourceType === DataType.UNDEFINED)
    return false

  return true
}
