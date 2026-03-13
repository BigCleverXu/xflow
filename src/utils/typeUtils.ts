import { DataType } from '@/types/model/node'
import { toMillis } from '@/utils/dateUtils'

/**
 * 类型标签映射
 */
const TYPE_LABELS: Record<DataType, string> = {
  [DataType.STRING]: '文本',
  [DataType.NUMBER]: '数字',
  [DataType.BOOLEAN]: '布尔值',
  [DataType.OBJECT]: '对象',
  [DataType.ARRAY]: '数组',
  [DataType.NULL]: '空值',
  [DataType.UNDEFINED]: '未定义',
  [DataType.ANY]: '任意类型',
}

/**
 * 检查两个类型是否兼容
 * 规则：
 * - Any 类型与任意类型兼容
 * - 相同类型兼容
 * - Object 类型可以赋值给 Any
 * @param sourceType - 源类型
 * @param targetType - 目标类型
 * @returns 是否兼容
 */
export function isTypeCompatible(
  sourceType: DataType,
  targetType: DataType,
): boolean {
  if (sourceType === DataType.ANY || targetType === DataType.ANY) {
    return true
  }
  return sourceType === targetType
}

/**
 * 获取类型的显示标签
 * @param type - 数据类型
 * @returns 类型标签
 */
export function getDataTypeLabel(type: DataType): string {
  return TYPE_LABELS[type] || type
}

/**
 * 生成唯一ID
 * @param prefix - ID前缀，默认为 'id'
 * @returns 唯一ID字符串
 */
export function generateId(prefix: string = 'id'): string {
  const timestamp = toMillis().toString(36)
  const randomPart = Math.random().toString(36).substring(2, 9)
  return `${prefix}_${timestamp}_${randomPart}`
}
