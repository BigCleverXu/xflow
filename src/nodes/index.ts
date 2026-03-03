/*
 * @Author: xyj
 * @Date: 2026-02-18 13:35:22
 * @LastEditors: xyj
 * @LastEditTime: 2026-02-24 17:25:28
 * @Description: 文件说明
 */
import LogicFlow from '@logicflow/core'
import { nodeRegistry } from './registry'

// Import all node files to register them with the registry
import './base'
import './output'
import './logic'

export const registerAllNodes = (lf: LogicFlow) => {
  // Register all nodes from the centralized registry
  nodeRegistry.registerToLogicFlow({ lf })
}

export * from './base/BaseHtmlNodeModel'
export * from './output'
export * from './logic'
export * from '@/types/node/config'
export * from './registry'
