import LogicFlow from '@logicflow/core'
import { BaseNodeModel } from './base/BaseNodeModel'
import { DataType, OutputDataConfig, InputDataConfig } from '@/types/model/node'

// Node configuration interface
export interface NodeConfig {
  type: string
  view: any
  model: BaseNodeModel & any
  category: string
  description?: string
  outputDataType?: DataType
  outputConfig?: OutputDataConfig
  inputConfig?: InputDataConfig
}

// Node category interface
export interface NodeCategory {
  id: string
  name: string
  color: string
  nodes: NodeConfig[]
}

// Registration options
export interface RegistrationOptions {
  lf: LogicFlow
  categories?: string[] // Optional: only register specific categories
}
