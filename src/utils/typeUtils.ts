import { DataType } from '@/types/model/node'

/**
 * 类型选项列表（用于下拉选择）
 */
export const DATA_TYPE_OPTIONS = [
  { value: DataType.STRING, label: '字符串 (String)' },
  { value: DataType.NUMBER, label: '数字 (Number)' },
  { value: DataType.BOOLEAN, label: '布尔值 (Boolean)' },
  { value: DataType.OBJECT, label: '对象 (Object)' },
  { value: DataType.ARRAY, label: '数组 (Array)' },
  { value: DataType.FILE, label: '文件 (File)' },
  { value: DataType.ANY, label: '任意类型 (Any)' }
]

/**
 * 类型标签映射
 */
const TYPE_LABELS: Record<DataType, string> = {
  [DataType.STRING]: '文本',
  [DataType.NUMBER]: '数字',
  [DataType.BOOLEAN]: '布尔值',
  [DataType.OBJECT]: '对象',
  [DataType.ARRAY]: '数组',
  [DataType.FILE]: '文件',
  [DataType.NULL]: '空值',
  [DataType.UNDEFINED]: '未定义',
  [DataType.ANY]: '任意类型'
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
export function isTypeCompatible(sourceType: DataType, targetType: DataType): boolean {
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
 * 获取类型不匹配时的建议
 * @param sourceType - 源类型
 * @param targetType - 目标类型
 * @returns 建议信息，如果类型匹配则返回 null
 */
export function getTypeMismatchSuggestion(sourceType: DataType, targetType: DataType): string | null {
  if (isTypeCompatible(sourceType, targetType)) {
    return null
  }

  const sourceLabel = getDataTypeLabel(sourceType)
  const targetLabel = getDataTypeLabel(targetType)

  if (targetType === DataType.STRING) {
    return `可以考虑将 ${sourceLabel} 转换为字符串`
  }

  if (targetType === DataType.NUMBER) {
    if (sourceType === DataType.STRING) {
      return '可以使用 Number() 或 parseInt()/parseFloat() 转换'
    }
    if (sourceType === DataType.BOOLEAN) {
      return '布尔值 true 转为 1，false 转为 0'
    }
  }

  if (targetType === DataType.BOOLEAN) {
    return '可以使用 Boolean() 进行转换'
  }

  if (targetType === DataType.ARRAY && sourceType === DataType.OBJECT) {
    return '可以使用 Object.values() 或 Object.keys() 转换为数组'
  }

  if (targetType === DataType.OBJECT && sourceType === DataType.ARRAY) {
    return '可以使用 Object.assign() 或展开运算符转换为对象'
  }

  return `类型不兼容：${sourceLabel} 无法直接赋值给 ${targetLabel}`
}

/**
 * 验证字段映射的类型匹配
 * @param sourceType - 源字段类型
 * @param targetType - 目标字段类型
 * @returns 验证结果，包含是否有效、警告信息和建议
 */
export function validateFieldMappingType(sourceType: DataType, targetType: DataType): { valid: boolean; warning?: string; suggestion?: string } {
  if (isTypeCompatible(sourceType, targetType)) {
    if (sourceType === DataType.ANY || targetType === DataType.ANY) {
      return {
        valid: true,
        warning: '使用了 Any 类型，运行时可能出现类型错误'
      }
    }
    return { valid: true }
  }

  const suggestion = getTypeMismatchSuggestion(sourceType, targetType)
  const sourceLabel = getDataTypeLabel(sourceType)
  const targetLabel = getDataTypeLabel(targetType)

  return {
    valid: false,
    warning: `类型不匹配：源字段类型为 ${sourceLabel}，目标字段类型为 ${targetLabel}`,
    suggestion: suggestion || undefined
  }
}

/**
 * 生成唯一ID
 * @param prefix - ID前缀，默认为 'id'
 * @returns 唯一ID字符串
 */
export function generateId(prefix: string = 'id'): string {
  const timestamp = Date.now().toString(36)
  const randomPart = Math.random().toString(36).substring(2, 9)
  return `${prefix}_${timestamp}_${randomPart}`
}
