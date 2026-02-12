/*
 * @Author: xyj
 * @Date: 2026-02-12 15:34:41
 * @LastEditors: xyj
 * @LastEditTime: 2026-02-12 17:33:20
 * @Description: 文件说明
 */
import LogicFlow from '@logicflow/core'
import { nodeRegistry } from './registry'

// Import all node files to register them with the registry
import './base'
import './input'
import './output'
import './process'
import './logic'
import './storage'

export const registerAllNodes = (lf: LogicFlow) => {
  // Register all nodes from the centralized registry
  nodeRegistry.registerToLogicFlow({ lf })
}

export * from './base/BaseNodeModel'
export * from './input'
export * from './output'
export * from './process'
export * from './logic'
export * from './storage'
export * from './types'
export * from './registry'
