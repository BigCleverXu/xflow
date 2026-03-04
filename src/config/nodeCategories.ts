/**
 * Node category configuration for the workflow application.
 * Centralized category definitions for node types.
 */

import { COLORS } from './colors'

export interface NodeCategoryConfig {
  id: string
  name: string
  color: string
  order: number
}

export const NODE_CATEGORIES: NodeCategoryConfig[] = [
  {
    id: 'start',
    name: '开始节点',
    color: COLORS.success,
    order: 0
  },
  {
    id: 'end',
    name: '结束节点',
    color: COLORS.danger,
    order: 1
  },
  {
    id: 'http',
    name: 'HTTP服务',
    color: COLORS.primary,
    order: 2
  },
  {
    id: 'flow',
    name: '流程控制',
    color: COLORS.warning,
    order: 3
  }
]

export function getCategoryById(categoryId: string): NodeCategoryConfig | undefined {
  return NODE_CATEGORIES.find(cat => cat.id === categoryId)
}
