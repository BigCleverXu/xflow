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
  'http-request': 'HTTP请求',
  'condition-logic': '条件判断',
  'switch-logic': '开关',
  'delay-logic': '延迟'
}

/**
 * Node type categories for styling purposes.
 */
export type NodeCategory = 'start' | 'end' | 'output' | 'logic' | 'custom'

/**
 * Node category mappings based on node type.
 */
export const NODE_TYPE_CATEGORIES: Record<string, NodeCategory> = {
  'start-node': 'start',
  'end-node': 'end',
  'http-request': 'output',
  'condition-logic': 'logic',
  'switch-logic': 'logic',
  'delay-logic': 'logic'
}

/**
 * Protected node types that cannot be deleted.
 */
export const PROTECTED_NODE_TYPES: string[] = ['start-node', 'end-node']

/**
 * Hidden node types that are not displayed in the node library.
 */
export const HIDDEN_NODE_TYPES: string[] = ['start-node', 'end-node']

/**
 * Get the category for a given node type.
 * @param nodeType - The node type string
 * @returns The node category or 'custom' as default
 */
export function getNodeCategory(nodeType: string): NodeCategory {
  return NODE_TYPE_CATEGORIES[nodeType] || 'custom'
}

/**
 * Check if a node type is protected (cannot be deleted).
 * @param nodeType - The node type string
 * @returns True if the node type is protected
 */
export function isProtectedNodeType(nodeType: string): boolean {
  return PROTECTED_NODE_TYPES.includes(nodeType)
}

/**
 * Check if a node type is hidden from the node library.
 * @param nodeType - The node type string
 * @returns True if the node type is hidden
 */
export function isHiddenNodeType(nodeType: string): boolean {
  return HIDDEN_NODE_TYPES.includes(nodeType)
}

/**
 * Get display label for a node type.
 * @param nodeType - The node type string
 * @param customLabel - Optional custom label to override default
 * @returns The display label
 */
export function getNodeTypeLabel(nodeType: string, customLabel?: string): string {
  if (customLabel) {
    return customLabel
  }
  return NODE_TYPE_LABELS[nodeType] || nodeType
}
