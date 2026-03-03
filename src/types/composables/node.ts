import { DataType, type OutputProperty } from '@/types/model/node'

export interface PreviousNode {
  id: string
  text: string
  type: string
  outputDataType: DataType
  outputProperties?: OutputProperty[]
}
