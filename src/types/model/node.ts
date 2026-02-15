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
 * 输出数据配置
 */
export interface OutputDataConfig {
  type: DataType
  description?: string
  required?: boolean
}

/**
 * 输入数据配置
 */
export interface InputDataConfig {
  sourceNodeId?: string
  sourceField?: string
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
}
