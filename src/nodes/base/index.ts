import { RectNode } from '@logicflow/core'
import { nodeRegistry } from '../registry'
import { StartNodeModel } from './StartNodeModel'
import { EndNodeModel } from './EndNodeModel'
import { DataType } from '@/types/model/node'

nodeRegistry.registerNode({
  type: 'start-node',
  category: 'custom',
  model: StartNodeModel,
  view: RectNode,
  outputDataType: DataType.ANY
})

nodeRegistry.registerNode({
  type: 'end-node',
  category: 'custom',
  model: EndNodeModel,
  view: RectNode,
  outputDataType: DataType.ANY
})

export * from './BaseNodeModel'
export * from './StartNodeModel'
export * from './EndNodeModel'
