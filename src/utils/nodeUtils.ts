import { NODE_COLORS } from '@/config/colors'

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

export function getEditorLanguage(fieldKey: string): string {
  const keyToLanguage: Record<string, string> = {
    function: 'javascript',
    headers: 'json',
    body: 'json',
    data: 'json',
    query: 'sql',
    template: 'mustache',
    cases: 'json',
    payload: 'json',
  }
  return keyToLanguage[fieldKey] || 'plaintext'
}

export function getNodeColorByType(nodeType: string): string {
  if (nodeType.includes('logic')) return NODE_COLORS.logic.stroke
  if (nodeType.includes('output')) return NODE_COLORS.output.stroke
  return NODE_COLORS.custom.stroke
}
