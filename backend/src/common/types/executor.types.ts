/**
 * 执行器公共类型定义
 * 用于各执行器节点的参数类型定义
 */

/**
 * Body 参数定义
 */
export interface BodyParam {
  key: string;
  valueType: 'fixed' | 'dynamic';
  fixedValue?: string;
  sourceNodeId?: string;
  sourceFieldPath?: string;
}

/**
 * Header 参数定义
 */
export interface HeaderParam {
  key: string;
  valueType: 'fixed' | 'dynamic';
  fixedValue?: string;
  sourceNodeId?: string;
  sourceFieldPath?: string;
}

/**
 * Auth 参数定义
 */
export interface AuthParam {
  id: string;
  key: string;
  location: 'header' | 'query';
  valueType: 'fixed' | 'node';
  fixedValue?: string;
  sourceNodeId?: string;
  sourceFieldPath?: string;
}

/**
 * Query 参数定义
 */
export interface QueryParam {
  id: string;
  key: string;
  valueType: 'fixed' | 'node';
  fixedValue?: string;
  sourceNodeId?: string;
  sourceFieldPath?: string;
}
