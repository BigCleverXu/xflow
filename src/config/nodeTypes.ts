/**
 * Node type configuration for the workflow application.
 * Contains node type labels, categories, and type definitions.
 */

/**
 * Node type label mappings for display purposes.
 */
export const NODE_TYPE_LABELS: Record<string, string> = {
  'start-node': '开始',
  'end-node': '结束',
  'http-node': 'HTTP请求',
  'condition-node': '条件判断',
  'switch-node': '开关',
  'delay-node': '延迟',
  'serialize-node': '序列化',
  'deserialize-node': '反序列化',
}

/**
 * Node type categories for styling purposes.
 */
export type NodeCategory = 'start' | 'end' | 'http' | 'flow' | 'data'

/**
 * Node category mappings based on node type.
 */
export const NODE_TYPE_CATEGORIES: Record<string, NodeCategory> = {
  'start-node': 'start',
  'end-node': 'end',
  'http-node': 'http',
  'condition-node': 'flow',
  'switch-node': 'flow',
  'delay-node': 'flow',
  'serialize-node': 'data',
  'deserialize-node': 'data',
}

/**
 * Protected node types that cannot be deleted.
 */
export const PROTECTED_NODE_TYPES: string[] = ['start-node', 'end-node']

/**
 * Hidden node types that are not displayed in the node library.
 */
export const HIDDEN_NODE_TYPES: string[] = ['start-node', 'end-node']

export function getNodeTypeLabel(
  nodeType: string,
  customLabel?: string,
): string {
  if (customLabel) {
    return customLabel
  }
  return NODE_TYPE_LABELS[nodeType] || nodeType
}
