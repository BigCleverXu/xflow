/*
 * @Author: xyj
 * @Date: 2026-02-28 14:09:54
 * @LastEditors: xyj
 * @LastEditTime: 2026-03-02 08:33:58
 * @Description: 文件说明
 */
import { DataType } from '@/types/model/node'
import { nodeRegistry } from '@/nodes/registry'
import { StartNodeModel } from './StartNodeModel'
import { EndNodeModel } from './EndNodeModel'
import { StartNodeView, EndNodeView } from './BaseNodeViews'

nodeRegistry.registerNode({
  type: 'start-node',
  category: 'custom',
  model: StartNodeModel,
  view: StartNodeView,
  outputDataType: DataType.ANY
})

nodeRegistry.registerNode({
  type: 'end-node',
  category: 'custom',
  model: EndNodeModel,
  view: EndNodeView,
  outputDataType: DataType.ANY
})

export * from './BaseHtmlNodeModel'
export * from './BaseNodeView'
export * from './BaseNodeViews'
export * from './EndNodeModel'
export * from './StartNodeModel'
