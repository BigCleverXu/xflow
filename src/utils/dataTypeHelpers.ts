import { DataType } from '@/types/model/node'

const TYPE_LABELS: Record<DataType, string> = {
  [DataType.STRING]: 'String',
  [DataType.NUMBER]: 'Number',
  [DataType.BOOLEAN]: 'Boolean',
  [DataType.OBJECT]: 'Object',
  [DataType.ARRAY]: 'Array',
  [DataType.FILE]: 'File',
  [DataType.NULL]: 'Null',
  [DataType.UNDEFINED]: 'Undefined',
  [DataType.ANY]: 'Any'
}

const TYPE_LABELS_CN: Record<DataType, string> = {
  [DataType.STRING]: '字符串',
  [DataType.NUMBER]: '数字',
  [DataType.BOOLEAN]: '布尔值',
  [DataType.OBJECT]: '对象',
  [DataType.ARRAY]: '数组',
  [DataType.FILE]: '文件',
  [DataType.NULL]: '空值',
  [DataType.UNDEFINED]: '未定义',
  [DataType.ANY]: '任意'
}

const TYPE_COLORS: Record<DataType, string> = {
  [DataType.STRING]: 'bg-green-100 text-green-700',
  [DataType.NUMBER]: 'bg-blue-100 text-blue-700',
  [DataType.BOOLEAN]: 'bg-purple-100 text-purple-700',
  [DataType.OBJECT]: 'bg-orange-100 text-orange-700',
  [DataType.ARRAY]: 'bg-cyan-100 text-cyan-700',
  [DataType.FILE]: 'bg-pink-100 text-pink-700',
  [DataType.NULL]: 'bg-gray-100 text-gray-700',
  [DataType.UNDEFINED]: 'bg-gray-100 text-gray-700',
  [DataType.ANY]: 'bg-gray-100 text-gray-700'
}

const TYPE_STYLES: Record<DataType, string> = {
  [DataType.STRING]: 'bg-green-100 text-green-700',
  [DataType.NUMBER]: 'bg-blue-100 text-blue-700',
  [DataType.BOOLEAN]: 'bg-purple-100 text-purple-700',
  [DataType.OBJECT]: 'bg-orange-100 text-orange-700',
  [DataType.ARRAY]: 'bg-cyan-100 text-cyan-700',
  [DataType.FILE]: 'bg-pink-100 text-pink-700',
  [DataType.NULL]: 'bg-gray-100 text-gray-700',
  [DataType.UNDEFINED]: 'bg-gray-100 text-gray-700',
  [DataType.ANY]: 'bg-gray-100 text-gray-700'
}

export function getTypeLabel(type?: DataType): string {
  if (!type) return 'Any'
  return TYPE_LABELS[type] || type
}

export function getTypeLabelCn(type?: DataType): string {
  if (!type) return '任意'
  return TYPE_LABELS_CN[type] || type
}

export function getTypeColor(type?: DataType): string {
  if (!type) return TYPE_COLORS[DataType.ANY]
  return TYPE_COLORS[type] || TYPE_COLORS[DataType.ANY]
}

export function getTypeStyle(type?: DataType): string {
  if (!type) return TYPE_STYLES[DataType.ANY]
  return TYPE_STYLES[type] || TYPE_STYLES[DataType.ANY]
}

export const TYPE_SELECT_OPTIONS = [
  { value: DataType.STRING, label: 'String' },
  { value: DataType.NUMBER, label: 'Number' },
  { value: DataType.BOOLEAN, label: 'Boolean' },
  { value: DataType.ARRAY, label: 'Array' },
  { value: DataType.OBJECT, label: 'Object' },
  { value: DataType.FILE, label: 'File' },
  { value: DataType.ANY, label: 'Any' }
]
