/*
 * @Author: xyj
 * @Date: 2026-02-12 16:00:46
 * @LastEditors: xyj
 * @LastEditTime: 2026-02-12 16:16:57
 * @Description: 文件说明
 */
import LogicFlow from '@logicflow/core'
import { BaseNodeModel } from './base/BaseNodeModel'

// Node configuration interface
export interface NodeConfig {
  type: string
  view: any
  model: BaseNodeModel & any
  category: string
  description?: string
}

// Node category interface
export interface NodeCategory {
  id: string
  name: string
  color: string
  nodes: NodeConfig[]
}

// Registration options
export interface RegistrationOptions {
  lf: LogicFlow
  categories?: string[] // Optional: only register specific categories
}
