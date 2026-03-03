import { DataType } from '@/types/model/node'
import { nodeRegistry } from '@/nodes/registry'
import { NODE_CATEGORIES, getCategoryById, type NodeCategoryConfig } from './nodeCategories'
import { NODE_TYPE_CATEGORIES } from './nodeTypes'

import { StartNodeModel } from '@/nodes/base/StartNodeModel'
import { EndNodeModel } from '@/nodes/base/EndNodeModel'
import { StartNodeView, EndNodeView } from '@/nodes/base/BaseNodeViews'

import { HttpRequestNodeModel } from '@/nodes/output'
import { HttpRequestNodeView } from '@/nodes/output/views'

import { ConditionLogicNodeModel, SwitchLogicNodeModel, DelayLogicNodeModel } from '@/nodes/logic'
import { ConditionLogicNodeView, SwitchLogicNodeView, DelayLogicNodeView } from '@/nodes/logic/views'

export interface NodeLibraryCategory {
  id: string
  name: string
  color: string
  order: number
}

export interface NodeLibraryItem {
  type: string
  description: string
  outputDataType: DataType
}

export const NODE_LIBRARY_ITEMS: NodeLibraryItem[] = [
  {
    type: 'start-node',
    description: '开始节点',
    outputDataType: DataType.ANY
  },
  {
    type: 'end-node',
    description: '结束节点',
    outputDataType: DataType.ANY
  },
  {
    type: 'http-request',
    description: 'HTTP请求节点',
    outputDataType: DataType.OBJECT
  },
  {
    type: 'condition-logic',
    description: '条件判断节点',
    outputDataType: DataType.ANY
  },
  {
    type: 'switch-logic',
    description: '开关节点',
    outputDataType: DataType.ANY
  },
  {
    type: 'delay-logic',
    description: '延迟节点',
    outputDataType: DataType.ANY
  }
]

function getNodeCategory(nodeType: string): string {
  return NODE_TYPE_CATEGORIES[nodeType] || 'custom'
}

const nodeViewMap: Record<string, any> = {
  'start-node': StartNodeView,
  'end-node': EndNodeView,
  'http-request': HttpRequestNodeView,
  'condition-logic': ConditionLogicNodeView,
  'switch-logic': SwitchLogicNodeView,
  'delay-logic': DelayLogicNodeView
}

const nodeModelMap: Record<string, any> = {
  'start-node': StartNodeModel,
  'end-node': EndNodeModel,
  'http-request': HttpRequestNodeModel,
  'condition-logic': ConditionLogicNodeModel,
  'switch-logic': SwitchLogicNodeModel,
  'delay-logic': DelayLogicNodeModel
}

function registerNodeFromConfig(item: NodeLibraryItem): void {
  const view = nodeViewMap[item.type]
  const model = nodeModelMap[item.type]

  if (!view || !model) {
    console.warn(`Cannot register node ${item.type}: missing view or model`)
    return
  }

  const category = getNodeCategory(item.type)

  nodeRegistry.registerNode({
    type: item.type,
    view,
    model,
    category,
    description: item.description,
    outputDataType: item.outputDataType
  })
}

export function initializeNodeLibrary(): void {
  NODE_CATEGORIES.forEach(category => {
    nodeRegistry.registerCategory(category)
  })

  NODE_LIBRARY_ITEMS.forEach(item => {
    registerNodeFromConfig(item)
  })
}

export function getNodeByType(type: string): NodeLibraryItem | undefined {
  return NODE_LIBRARY_ITEMS.find(item => item.type === type)
}

export function getNodesByCategory(categoryId: string): NodeLibraryItem[] {
  return NODE_LIBRARY_ITEMS.filter(item => getNodeCategory(item.type) === categoryId)
}

initializeNodeLibrary()

export * from './nodeTypes'
