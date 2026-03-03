import { DataType, type OutputProperty } from '@/types/model/node'

export interface UpstreamNode {
  id: string
  label: string
  type: string
  outputType: DataType
  outputProperties?: OutputProperty[]
  distance?: number
}

export interface CascaderOption {
  value: string
  label: string
  dataType?: DataType
  children?: CascaderOption[]
}
