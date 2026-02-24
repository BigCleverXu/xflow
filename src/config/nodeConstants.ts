import { Inbox, Cog, ArrowUpFromLine, HelpCircle } from 'lucide-vue-next'
import type { Component } from 'vue'

export const PROTECTED_NODE_TYPES = ['start-node', 'end-node']

export const NODE_ICON_MAP: Record<string, Component> = {
  'http-request': ArrowUpFromLine,
  'condition-logic': HelpCircle,
  'switch-logic': HelpCircle,
  'delay-logic': HelpCircle
}

export const NODE_LABEL_MAP: Record<string, string> = {
  'http-request': 'HTTP请求',
  'condition-logic': '条件判断',
  'switch-logic': '开关',
  'delay-logic': '延迟'
}

export const HIDDEN_NODE_TYPES = ['start-node', 'end-node']

export const DEFAULT_NODE_PROPERTIES = {
  data: '',
  operation: 'identity',
  condition: 'true'
}

export const DATA_TYPE_OPTIONS = [
  { value: 'string', label: '字符串 (String)' },
  { value: 'number', label: '数字 (Number)' },
  { value: 'boolean', label: '布尔值 (Boolean)' },
  { value: 'object', label: '对象 (Object)' },
  { value: 'array', label: '数组 (Array)' },
  { value: 'file', label: '文件 (File)' },
  { value: 'any', label: '任意类型 (Any)' }
]

export function getNodeIcon(nodeType: string): Component {
  return NODE_ICON_MAP[nodeType] || Cog
}

export function getNodeLabel(nodeType: string, description?: string): string {
  if (description) {
    return description
  }
  return NODE_LABEL_MAP[nodeType] || nodeType
}

export function isProtectedNodeType(nodeType: string): boolean {
  return PROTECTED_NODE_TYPES.includes(nodeType)
}

export function getProtectedNodeName(nodeType: string): string {
  return nodeType === 'start-node' ? '开始节点' : '结束节点'
}
