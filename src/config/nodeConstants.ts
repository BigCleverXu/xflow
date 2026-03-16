import {
  Play,
  Square,
  Globe,
  GitBranch,
  Share2,
  Clock,
  Circle,
  Code,
  Braces,
} from 'lucide-vue-next'
import type { Component } from 'vue'
import { ConditionOperator, DataType } from '@/types/model/node'

export {
  PROTECTED_NODE_TYPES,
  HIDDEN_NODE_TYPES,
  NODE_TYPE_LABELS,
  getNodeTypeLabel,
} from './nodeTypes'

import { NODE_TYPE_LABELS } from './nodeTypes'

const NODE_ICON_MAP: Record<string, Component> = {
  'start-node': Play,
  'end-node': Square,
  'http-node': Globe,
  'condition-node': GitBranch,
  'switch-node': Share2,
  'delay-node': Clock,
  'serialize-node': Code,
  'deserialize-node': Braces,
}

export const DEFAULT_NODE_PROPERTIES = {
  data: '',
  operation: 'identity',
  condition: 'true',
}

export const DATA_TYPE_OPTIONS = [
  { value: 'string', label: '字符串 (String)' },
  { value: 'number', label: '数字 (Number)' },
  { value: 'boolean', label: '布尔值 (Boolean)' },
  { value: 'object', label: '对象 (Object)' },
  { value: 'array', label: '数组 (Array)' },
  { value: 'any', label: '任意类型 (Any)' },
]

export function getNodeIcon(nodeType: string): Component {
  return NODE_ICON_MAP[nodeType] || Circle
}

export function getNodeLabel(nodeType: string, description?: string): string {
  if (description) {
    return description
  }
  return NODE_TYPE_LABELS[nodeType] || nodeType
}

export function getProtectedNodeName(nodeType: string): string {
  return nodeType === 'start-node' ? '开始节点' : '结束节点'
}

export const OPERATOR_OPTIONS = [
  { value: ConditionOperator.EQ, label: '等于' },
  { value: ConditionOperator.NE, label: '不等于' },
  { value: ConditionOperator.GT, label: '大于' },
  { value: ConditionOperator.LT, label: '小于' },
  { value: ConditionOperator.GTE, label: '大于等于' },
  { value: ConditionOperator.LTE, label: '小于等于' },
  { value: ConditionOperator.CONTAINS, label: '包含' },
  { value: ConditionOperator.NOT_CONTAINS, label: '不包含' },
  { value: ConditionOperator.IS_EMPTY, label: '为空' },
  { value: ConditionOperator.IS_NOT_EMPTY, label: '不为空' },
]

export const getFilteredOperatorOptions = (sourceDataType?: DataType) => {
  if (sourceDataType === DataType.BOOLEAN) {
    return OPERATOR_OPTIONS.filter((opt) =>
      [
        ConditionOperator.EQ,
        ConditionOperator.NE,
        ConditionOperator.IS_EMPTY,
        ConditionOperator.IS_NOT_EMPTY,
      ].includes(opt.value),
    )
  }
  return OPERATOR_OPTIONS
}
