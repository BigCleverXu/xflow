// 从 @logicflow/core 导入正确的类型
import type { LogicFlow } from '@logicflow/core'

// 定义流程图所需的类型
export interface Node {
  id: string
  type: string
  x: number
  y: number
  text?: string
  properties?: Record<string, any>
}

export interface Edge {
  id: string
  sourceNodeId: string
  targetNodeId: string
  type?: string
  text?: string
  properties?: Record<string, any>
}

/**
 * 流程图配置选项
 */
export interface FlowOptions {
  /**
   * 流程图容器ID
   */
  container: string
  /**
   * 流程图宽度
   */
  width?: number
  /**
   * 流程图高度
   */
  height?: number
  /**
   * 是否开启网格
   */
  grid?: boolean
  /**
   * 是否开启缩放
   */
  zoom?: boolean
  /**
   * 是否开启拖拽
   */
  drag?: boolean
}

/**
 * 流程图数据
 */
export interface FlowData {
  /**
   * 节点列表
   */
  nodes: Node[]
  /**
   * 边列表
   */
  edges: Edge[]
}

/**
 * 流程图状态
 */
export interface FlowState {
  /**
   * 流程图是否加载中
   */
  loading: boolean
  /**
   * 流程图数据
   */
  data: FlowData
  /**
   * 当前选中的节点ID
   */
  selectedNodeId: string | null
  /**
   * 当前选中的边ID
   */
  selectedEdgeId: string | null
}

/**
 * 流程图操作类型
 */
export enum FlowActionType {
  /**
   * 设置流程图数据
   */
  SET_FLOW_DATA = 'SET_FLOW_DATA',
  /**
   * 添加节点
   */
  ADD_NODE = 'ADD_NODE',
  /**
   * 删除节点
   */
  REMOVE_NODE = 'REMOVE_NODE',
  /**
   * 更新节点
   */
  UPDATE_NODE = 'UPDATE_NODE',
  /**
   * 添加边
   */
  ADD_EDGE = 'ADD_EDGE',
  /**
   * 删除边
   */
  REMOVE_EDGE = 'REMOVE_EDGE',
  /**
   * 更新边
   */
  UPDATE_EDGE = 'UPDATE_EDGE',
  /**
   * 选择节点
   */
  SELECT_NODE = 'SELECT_NODE',
  /**
   * 选择边
   */
  SELECT_EDGE = 'SELECT_EDGE',
  /**
   * 取消选择
   */
  DESELECT = 'DESELECT',
  /**
   * 设置加载状态
   */
  SET_LOADING = 'SET_LOADING'
}

/**
 * 流程图操作
 */
export type FlowAction =
  | { type: FlowActionType.SET_FLOW_DATA; payload: FlowData }
  | { type: FlowActionType.ADD_NODE; payload: Node }
  | { type: FlowActionType.REMOVE_NODE; payload: string }
  | { type: FlowActionType.UPDATE_NODE; payload: Node }
  | { type: FlowActionType.ADD_EDGE; payload: Edge }
  | { type: FlowActionType.REMOVE_EDGE; payload: string }
  | { type: FlowActionType.UPDATE_EDGE; payload: Edge }
  | { type: FlowActionType.SELECT_NODE; payload: string | null }
  | { type: FlowActionType.SELECT_EDGE; payload: string | null }
  | { type: FlowActionType.DESELECT }
  | { type: FlowActionType.SET_LOADING; payload: boolean }
