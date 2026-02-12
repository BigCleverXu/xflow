import type EdgeConfig from '@logicflow/core';

/**
 * 边类型枚举
 */
export enum EdgeType {
  /**
   * 直线
   */
  STRAIGHT = 'straight',
  /**
   * 折线
   */
  POLYLINE = 'polyline',
  /**
   * 曲线
   */
  CURVE = 'curve',
}

/**
 * 边样式
 */
export interface EdgeStyle {
  /**
   * 边宽度
   */
  strokeWidth: number;
  /**
   * 边颜色
   */
  stroke: string;
  /**
   * 边文字颜色
   */
  textColor: string;
  /**
   * 边字体大小
   */
  fontSize: number;
  /**
   * 边是否虚线
   */
  dashed: boolean;
  /**
   * 虚线间隔
   */
  dasharray?: string;
}

/**
 * 自定义边配置
 */
export interface CustomEdgeConfig extends EdgeConfig {
  /**
   * 边类型
   */
  type: EdgeType;
  /**
   * 边样式
   */
  style?: EdgeStyle;
  /**
   * 边数据
   */
  data?: Record<string, any>;
  /**
   * 边起始节点ID
   */
  sourceNodeId: string;
  /**
   * 边目标节点ID
   */
  targetNodeId: string;
  /**
   * 边是否可拖拽
   */
  draggable?: boolean;
  /**
   * 边是否可选中
   */
  selectable?: boolean;
  /**
   * 边是否可编辑
   */
  editable?: boolean;
}

/**
 * 边属性
 */
export interface EdgeProps {
  /**
   * 边ID
   */
  id: string;
  /**
   * 边类型
   */
  type: EdgeType;
  /**
   * 边名称
   */
  label?: string;
  /**
   * 边起始节点ID
   */
  sourceNodeId: string;
  /**
   * 边目标节点ID
   */
  targetNodeId: string;
  /**
   * 边数据
   */
  data?: Record<string, any>;
  /**
   * 边样式
   */
  style?: EdgeStyle;
}

/**
 * 边事件处理函数类型
 */
export type EdgeEventHandler = (edge: CustomEdgeConfig) => void;
