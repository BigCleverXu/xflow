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

export function formatNumberForDisplay(
  value: number | undefined | null | string,
): string {
  if (value === undefined || value === null || value === '')
    return String(value)
  const num = Number(value)
  if (isNaN(num)) return String(value)
  if (Math.abs(num) < 1e-6 && num !== 0) {
    return num.toFixed(8).replace(/\.?0+$/, '')
  }
  if (Number.isInteger(num)) {
    return num.toLocaleString('zh-CN', { maximumFractionDigits: 0 })
  }
  return num.toLocaleString('zh-CN', { maximumFractionDigits: 8 })
}
