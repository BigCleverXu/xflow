import type NodeConfig from '@logicflow/core'

/**
 * 数据类型枚举
 */
export enum DataType {
  STRING = 'string',
  NUMBER = 'number',
  BOOLEAN = 'boolean',
  OBJECT = 'object',
  ARRAY = 'array',
  FILE = 'file',
  ANY = 'any'
}

/**
 * 输出属性定义（用于对象类型的属性配置）
 */
export interface OutputProperty {
  /**
   * 唯一标识
   */
  id: string
  /**
   * 属性名称
   */
  name: string
  /**
   * 属性类型
   */
  type: DataType
  /**
   * 是否必填
   */
  required: boolean
  /**
   * 属性描述
   */
  description?: string
  /**
   * 子属性（仅Object类型使用）
   */
  children?: OutputProperty[]
}

/**
 * 输出数据配置
 */
export interface OutputDataConfig {
  type: DataType
  description?: string
  required?: boolean
  /**
   * 对象属性列表（仅Object类型使用）
   */
  properties?: OutputProperty[]
}

/**
 * 字段映射关系
 */
export interface FieldMapping {
  /**
   * 唯一标识
   */
  id: string
  /**
   * 目标字段名称（当前节点输入字段）
   */
  targetField: string
  /**
   * 目标字段类型
   */
  targetType: DataType
  /**
   * 源节点ID
   */
  sourceNodeId: string
  /**
   * 源字段路径（支持嵌套，如 "user.name"）
   */
  sourceFieldPath: string
  /**
   * 源字段类型
   */
  sourceType: DataType
  /**
   * 类型是否匹配
   */
  typeMatch: boolean
  /**
   * 是否为固定值
   */
  isFixedValue?: boolean
  /**
   * 固定值内容
   */
  fixedValue?: any
}

/**
 * 级联选择器选项
 */
export interface CascaderOption {
  /**
   * 选项值
   */
  value: string
  /**
   * 显示标签
   */
  label: string
  /**
   * 数据类型
   */
  dataType?: DataType
  /**
   * 子选项
   */
  children?: CascaderOption[]
  /**
   * 是否禁用
   */
  disabled?: boolean
}

/**
 * 输入数据配置
 */
export interface InputDataConfig {
  sourceNodeId?: string
  sourceField?: string
  /**
   * 源字段路径（支持嵌套路径）
   */
  sourceFieldPath?: string
  expectedType: DataType
}

/**
 * 节点类型枚举
 */
export enum NodeType {
  /**
   * 开始节点
   */
  START = 'start',
  /**
   * 结束节点
   */
  END = 'end',
  /**
   * 处理节点
   */
  PROCESS = 'process',
  /**
   * 判断节点
   */
  JUDGMENT = 'judgment',
  /**
   * 自定义节点
   */
  CUSTOM = 'custom'
}

/**
 * 节点样式
 */
export interface NodeStyle {
  /**
   * 节点宽度
   */
  width: number
  /**
   * 节点高度
   */
  height: number
  /**
   * 节点背景颜色
   */
  backgroundColor: string
  /**
   * 节点边框颜色
   */
  borderColor: string
  /**
   * 节点文字颜色
   */
  textColor: string
  /**
   * 节点字体大小
   */
  fontSize: number
}

/**
 * 自定义节点配置
 */
export interface CustomNodeConfig extends NodeConfig {
  /**
   * 节点类型
   */
  type: NodeType
  /**
   * 节点样式
   */
  style?: NodeStyle
  /**
   * 节点数据
   */
  data?: Record<string, any>
  /**
   * 节点位置X坐标
   */
  x: number
  /**
   * 节点位置Y坐标
   */
  y: number
  /**
   * 节点是否可拖拽
   */
  draggable?: boolean
  /**
   * 节点是否可选中
   */
  selectable?: boolean
  /**
   * 节点是否可连接
   */
  connectable?: boolean
}

/**
 * 节点属性
 */
export interface NodeProps {
  /**
   * 节点ID
   */
  id: string
  /**
   * 节点类型
   */
  type: NodeType
  /**
   * 节点名称
   */
  label: string
  /**
   * 节点位置X坐标
   */
  x: number
  /**
   * 节点位置Y坐标
   */
  y: number
  /**
   * 节点数据
   */
  data?: Record<string, any>
  /**
   * 节点样式
   */
  style?: NodeStyle
}

/**
 * 节点事件处理函数类型
 */
export type NodeEventHandler = (node: CustomNodeConfig) => void

/**
 * 输入变量配置
 */
export interface InputVariable {
  /**
   * 唯一标识
   */
  id: string
  /**
   * 变量名称
   */
  name: string
  /**
   * 变量类型
   */
  type: DataType
  /**
   * 是否必填
   */
  required: boolean
  /**
   * 子属性（仅Object类型使用）
   */
  children?: InputVariable[]
  /**
   * 变量值（用户填写的值）
   */
  value?: any
  /**
   * 值来源节点ID
   */
  sourceNodeId?: string
  /**
   * 值来源字段路径
   */
  sourceFieldPath?: string
  /**
   * 是否为固定值
   */
  isFixedValue?: boolean
  /**
   * 固定值内容
   */
  fixedValue?: any
}
