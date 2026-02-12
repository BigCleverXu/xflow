import LogicFlow from '@logicflow/core'
import { BaseNodeModel } from './base/BaseNodeModel'

// Node configuration interface
export interface NodeConfig {
  type: string
  view: any
  model: {
    new (props: any): BaseNodeModel
  }
  category: string
  description?: string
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
