import { DataType } from '@/types/model/node'
import { nodeRegistry } from '@/nodes/registry'
import { NODE_CATEGORIES } from './nodeCategories'
import { NODE_TYPE_CATEGORIES } from './nodeTypes'

import { StartNodeModel } from '@/nodes/base/StartNodeModel'
import { EndNodeModel } from '@/nodes/base/EndNodeModel'
import { StartNodeView, EndNodeView } from '@/nodes/base/BaseNodeViews'

import { HttpNodeModel } from '@/nodes/http'
import { HttpNodeView } from '@/nodes/http/views'

import {
  ConditionNodeModel,
  SwitchNodeModel,
  DelayNodeModel,
} from '@/nodes/flow'
import {
  ConditionNodeView,
  SwitchNodeView,
  DelayNodeView,
} from '@/nodes/flow/views'

import { SerializeNodeModel, SerializeNodeView } from '@/nodes/serialize'
import { DeserializeNodeModel, DeserializeNodeView } from '@/nodes/deserialize'

interface NodeLibraryItem {
  type: string
  description: string
  outputDataType: DataType
}

const NODE_LIBRARY_ITEMS: NodeLibraryItem[] = [
  {
    type: 'start-node',
    description: '开始节点',
    outputDataType: DataType.ANY,
  },
  {
    type: 'end-node',
    description: '结束节点',
    outputDataType: DataType.ANY,
  },
  {
    type: 'http-node',
    description: 'HTTP请求节点',
    outputDataType: DataType.OBJECT,
  },
  {
    type: 'condition-node',
    description: '条件判断节点',
    outputDataType: DataType.ANY,
  },
  {
    type: 'switch-node',
    description: '开关节点',
    outputDataType: DataType.ANY,
  },
  {
    type: 'delay-node',
    description: '延迟节点',
    outputDataType: DataType.ANY,
  },
  {
    type: 'serialize-node',
    description: '序列化节点',
    outputDataType: DataType.STRING,
  },
  {
    type: 'deserialize-node',
    description: '反序列化节点',
    outputDataType: DataType.OBJECT,
  },
]

function getNodeCategory(nodeType: string): string {
  return NODE_TYPE_CATEGORIES[nodeType] || 'custom'
}

const nodeViewMap: Record<string, any> = {
  'start-node': StartNodeView,
  'end-node': EndNodeView,
  'http-node': HttpNodeView,
  'condition-node': ConditionNodeView,
  'switch-node': SwitchNodeView,
  'delay-node': DelayNodeView,
  'serialize-node': SerializeNodeView,
  'deserialize-node': DeserializeNodeView,
}

const nodeModelMap: Record<string, any> = {
  'start-node': StartNodeModel,
  'end-node': EndNodeModel,
  'http-node': HttpNodeModel,
  'condition-node': ConditionNodeModel,
  'switch-node': SwitchNodeModel,
  'delay-node': DelayNodeModel,
  'serialize-node': SerializeNodeModel,
  'deserialize-node': DeserializeNodeModel,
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
    outputDataType: item.outputDataType,
  })
}

function initializeNodeLibrary(): void {
  NODE_CATEGORIES.forEach((category) => {
    nodeRegistry.registerCategory(category)
  })

  NODE_LIBRARY_ITEMS.forEach((item) => {
    registerNodeFromConfig(item)
  })
}

initializeNodeLibrary()

export * from './nodeTypes'
