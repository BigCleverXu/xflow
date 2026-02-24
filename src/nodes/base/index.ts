import { RectNode } from '@logicflow/core'
import { DataType } from '../../types/model/node'
import { nodeRegistry } from '../registry'
import { EndNodeModel } from './EndNodeModel'
import { StartNodeModel } from './StartNodeModel'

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

export * from './BaseModel'
export * from './BaseNodeModel'
export * from './EndNodeModel'
export * from './StartNodeModel'
