import { RectNode } from '@logicflow/core'
import { nodeRegistry } from '../registry'
import { StartNodeModel } from './StartNodeModel'
import { EndNodeModel } from './EndNodeModel'

// 注册开始节点
nodeRegistry.registerNode({
  type: 'start-node',
  category: 'custom',
  model: StartNodeModel,
  view: RectNode
})

// 注册结束节点
nodeRegistry.registerNode({
  type: 'end-node',
  category: 'custom',
  model: EndNodeModel,
  view: RectNode
})

export * from './BaseNodeModel'
export * from './StartNodeModel'
export * from './EndNodeModel'
