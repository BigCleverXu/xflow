import LogicFlow from '@logicflow/core'
import { DataType } from '@/types/model/node'

export interface NodeConfig {
  type: string
  view: any
  model: any
  category: string
  description?: string
  outputDataType?: DataType
}

export interface NodeCategoryInfo {
  id: string
  name: string
  color: string
  nodes: NodeConfig[]
  order?: number
}

export interface RegistrationOptions {
  lf: LogicFlow
  categories?: string[]
}
