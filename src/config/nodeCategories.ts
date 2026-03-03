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
    id: 'custom',
    name: '基础节点',
    color: COLORS.gray,
    order: 2
  },
  {
    id: 'logic',
    name: '逻辑节点',
    color: COLORS.warning,
    order: 3
  },
  {
    id: 'output',
    name: '输出节点',
    color: COLORS.primary,
    order: 4
  }
]

export function getCategoryById(categoryId: string): NodeCategoryConfig | undefined {
  return NODE_CATEGORIES.find(cat => cat.id === categoryId)
}

export function getCategoryColor(categoryId: string): string {
  const category = getCategoryById(categoryId)
  return category?.color || '#8c8c8c'
}
