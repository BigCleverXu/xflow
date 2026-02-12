import LogicFlow from '@logicflow/core'
import { nodeRegistry } from './registry'

// Import all node files to register them with the registry
import './customNodes'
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
export * from './customNodes'
export * from './input'
export * from './output'
export * from './process'
export * from './logic'
export * from './storage'
export * from './types'
export * from './registry'
