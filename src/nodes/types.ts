import LogicFlow from '@logicflow/core'
import { BaseNodeModel } from './base/BaseNodeModel'
import { DataType } from '@/types/model/node'

// Node configuration interface
export interface NodeConfig {
  type: string
  view: any
  model: BaseNodeModel & any
  category: string
  description?: string
  outputDataType?: DataType
}

// Node category interface
export interface NodeCategory {
  id: string
  name: string
  color: string
  nodes: NodeConfig[]
  order?: number // 分类排序顺序
}

// Registration options
export interface RegistrationOptions {
  lf: LogicFlow
  categories?: string[] // Optional: only register specific categories
}
