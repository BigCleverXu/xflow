import LogicFlow from '@logicflow/core'
import { BaseHtmlNodeModel } from './base/BaseHtmlNodeModel'
import { DataType } from '@/types/model/node'

export interface NodeConfig {
  type: string
  view: any
  model: BaseHtmlNodeModel & any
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

export type AuthType = 'none' | 'bearer' | 'apiKey' | 'basic' | 'custom'
export type AuthSource = 'header' | 'query'
export type TokenSource = 'fixed' | 'variable'

export interface AuthConfig {
  authType: AuthType
  authSource: AuthSource
  authKey?: string
  tokenSource?: TokenSource
  tokenValue?: string
  tokenVariable?: string
  customProvider?: string
}

export interface AuthErrorResponse {
  success: false
  error: {
    code: 'AUTH_ERROR' | 'AUTH_MISSING' | 'AUTH_INVALID' | 'AUTH_EXPIRED'
    message: string
    details?: Record<string, any>
  }
}

export interface AuthResult {
  headers?: Record<string, string>
  query?: Record<string, string>
  isValid: boolean
  error?: AuthErrorResponse['error']
}

export interface AuthProvider {
  readonly type: AuthType
  applyAuth(config: AuthConfig, executionStore: any): AuthResult
  validateToken?(token: string): boolean
}
