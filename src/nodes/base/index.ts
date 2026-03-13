import { DataType } from '@/types/model/node'
import { nodeRegistry } from '@/nodes/registry'
import { NODE_TYPE_CATEGORIES } from '@/config/nodeTypes'
import { StartNodeModel } from './StartNodeModel'
import { EndNodeModel } from './EndNodeModel'
import { StartNodeView, EndNodeView } from './BaseNodeViews'

nodeRegistry.registerNode({
  type: 'start-node',
  category: NODE_TYPE_CATEGORIES['start-node'],
  model: StartNodeModel,
  view: StartNodeView,
  outputDataType: DataType.ANY,
})

nodeRegistry.registerNode({
  type: 'end-node',
  category: NODE_TYPE_CATEGORIES['end-node'],
  model: EndNodeModel,
  view: EndNodeView,
  outputDataType: DataType.ANY,
})

export * from './BaseHtmlNodeModel'
export * from './BaseNodeView'
export * from './BaseNodeViews'
export * from './EndNodeModel'
export * from './StartNodeModel'
