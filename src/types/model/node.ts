export enum DataType {
  ANY = 'any',
  STRING = 'string',
  NUMBER = 'number',
  BOOLEAN = 'boolean',
  OBJECT = 'object',
  ARRAY = 'array',
  NULL = 'null',
  UNDEFINED = 'undefined',
  FILE = 'file'
}

export interface OutputProperty {
  id: string
  name: string
  type: DataType
  required?: boolean
  description?: string
  children?: OutputProperty[]
}

export interface FieldMapping {
  id: string
  sourceField: string
  targetField: string
  transform?: string
  typeMatch?: boolean
  isFixedValue?: boolean
  fixedValue?: any
  sourceNodeId?: string
  sourceFieldPath?: string
  sourceType?: DataType
  targetType?: DataType
}

export interface InputVariable {
  id: string
  name: string
  type: DataType
  required?: boolean
  isFixedValue?: boolean
  fixedValue?: any
  sourceNodeId?: string
  sourceFieldPath?: string
  value?: any
  children?: InputVariable[]
}
