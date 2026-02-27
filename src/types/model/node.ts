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

export enum ConditionOperator {
  GT = '>',
  LT = '<',
  EQ = '==',
  NE = '!=',
  GTE = '>=',
  LTE = '<='
}

export type TargetType = 'node' | 'fixed'

export type LogicRelation = 'AND' | 'OR'

export interface ConditionRule {
  id: string
  sourceNodeId?: string
  sourceFieldPath?: string
  operator: ConditionOperator
  targetType: TargetType
  targetNodeId?: string
  targetFieldPath?: string
  fixedValue?: any
  logicRelation?: LogicRelation
}

export enum SwitchOperator {
  EQ = '==',
  NE = '!=',
  GT = '>',
  LT = '<',
  GTE = '>=',
  LTE = '<=',
  CONTAINS = 'contains',
  NOT_CONTAINS = 'not_contains',
  IS_EMPTY = 'is_empty',
  IS_NOT_EMPTY = 'is_not_empty',
  REGEX = 'regex'
}

export interface SwitchRule {
  id: string
  label: string
  sourceNodeId?: string
  sourceFieldPath?: string
  operator: SwitchOperator
  targetType: TargetType
  targetNodeId?: string
  targetFieldPath?: string
  fixedValue?: any
}

export interface SwitchConditionGroup {
  id: string
  label?: string
  logic: LogicRelation
  rules: SwitchRule[]
}

export interface SwitchRulesConfig {
  rules: SwitchRuleItem[]
  logic?: LogicRelation
}

export type SwitchRuleItem = SwitchRule | SwitchConditionGroup

export function isSwitchRule(item: SwitchRuleItem): item is SwitchRule {
  return 'operator' in item
}

export function isSwitchConditionGroup(item: SwitchRuleItem): item is SwitchConditionGroup {
  return 'logic' in item && 'rules' in item
}

export interface BodyParamMapping {
  id: string
  key: string
  valueType: 'node' | 'fixed'
  sourceNodeId?: string
  sourceFieldPath?: string
  fixedValue?: string
}

export interface HeaderParamMapping {
  id: string
  key: string
  valueType: 'node' | 'fixed'
  sourceNodeId?: string
  sourceFieldPath?: string
  fixedValue?: string
}
