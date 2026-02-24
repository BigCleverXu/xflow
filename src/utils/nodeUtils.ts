import { getDataTypeLabel as getTypeLabel } from '@/utils/typeUtils'

export function getNodeText(node: any): string {
  if (!node) return '节点'
  const text = node.text
  if (typeof text === 'string') {
    return text
  } else if (text && typeof text === 'object' && 'value' in text) {
    return text.value
  }
  return '节点'
}

export function getDataTypeLabel(type: string): string {
  return getTypeLabel(type as any)
}

export function getEditorLanguage(fieldKey: string): string {
  const keyToLanguage: Record<string, string> = {
    function: 'javascript',
    headers: 'json',
    body: 'json',
    data: 'json',
    query: 'sql',
    template: 'mustache',
    cases: 'json',
    payload: 'json'
  }
  return keyToLanguage[fieldKey] || 'plaintext'
}

export function getNodeColorByType(nodeType: string): string {
  if (nodeType.includes('logic')) return '#fa8c16'
  if (nodeType.includes('output')) return '#722ed1'
  return '#8c8c8c'
}
