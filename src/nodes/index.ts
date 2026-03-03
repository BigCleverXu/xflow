import LogicFlow from '@logicflow/core'
import { nodeRegistry } from './registry'

import '@/config/nodeLibrary'

export const registerAllNodes = (lf: LogicFlow) => {
  nodeRegistry.registerToLogicFlow({ lf })
}

export * from './base/BaseHtmlNodeModel'
export * from './output'
export * from './logic'
export * from '@/types/node/config'
export * from './registry'
