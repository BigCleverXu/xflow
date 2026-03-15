import {
  Play,
  Square,
  Globe,
  GitBranch,
  Share2,
  Clock,
  Circle,
  FileJson,
  FileCode,
} from 'lucide-vue-next'
import type { Component } from 'vue'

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
  'serialize-node': FileJson,
  'deserialize-node': FileCode,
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
