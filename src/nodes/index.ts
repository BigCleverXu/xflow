import LogicFlow from '@logicflow/core'
import { registerCustomNodes } from './customNodes'
import { registerInputNodes } from './input'
import { registerOutputNodes } from './output'
import { registerProcessNodes } from './process'
import { registerLogicNodes } from './logic'
import { registerStorageNodes } from './storage'

export const registerAllNodes = (lf: LogicFlow) => {
  // 注册基础自定义节点
  registerCustomNodes(lf)
  
  // 注册各类功能节点
  registerInputNodes(lf)
  registerOutputNodes(lf)
  registerProcessNodes(lf)
  registerLogicNodes(lf)
  registerStorageNodes(lf)
}

export * from './base/BaseNodeModel'
export * from './customNodes'
export * from './input'
export * from './output'
export * from './process'
export * from './logic'
export * from './storage'
