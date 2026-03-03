/**
 * Node category configuration for the workflow application.
 * Centralized category definitions for node types.
 */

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
    color: '#52c41a',
    order: 0
  },
  {
    id: 'end',
    name: '结束节点',
    color: '#ff4d4f',
    order: 1
  },
  {
    id: 'custom',
    name: '基础节点',
    color: '#8c8c8c',
    order: 2
  },
  {
    id: 'logic',
    name: '逻辑节点',
    color: '#fa8c16',
    order: 3
  },
  {
    id: 'output',
    name: '输出节点',
    color: '#722ed1',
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
