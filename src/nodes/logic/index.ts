/*
 * @Author: xyj
 * @Date: 2026-02-16 11:09:28
 * @LastEditors: xyj
 * @LastEditTime: 2026-02-16 11:23:39
 * @Description: 文件说明
 */
import { RectNode } from '@logicflow/core'
import { BaseNodeModel } from '../base/BaseNodeModel'
import { nodeRegistry } from '../registry'
import { DataType } from '@/types/model/node'

nodeRegistry.registerNode({
  type: 'condition-logic',
  view: RectNode,
  model: class ConditionLogicNodeModel extends BaseNodeModel {
    getDefaultText(): string {
      return '条件判断'
    }

    getDefaultProperties(): Record<string, any> {
      return {
        condition: 'msg.payload',
        output: 'boolean'
      }
    }

    getDefaultOutputDataType(): DataType {
      return DataType.BOOLEAN
    }

    initNodeData(data: any) {
      super.initNodeData(data)
      this.setNodeCategory('logic')
    }
  },
  category: 'logic',
  description: '条件判断节点',
  outputDataType: DataType.BOOLEAN
})

nodeRegistry.registerNode({
  type: 'switch-logic',
  view: RectNode,
  model: class SwitchLogicNodeModel extends BaseNodeModel {
    getDefaultText(): string {
      return '开关'
    }

    getDefaultProperties(): Record<string, any> {
      return {
        property: 'payload',
        cases: '{}'
      }
    }

    getDefaultOutputDataType(): DataType {
      return DataType.ANY
    }

    initNodeData(data: any) {
      super.initNodeData(data)
      this.setNodeCategory('logic')
    }
  },
  category: 'logic',
  description: '开关节点',
  outputDataType: DataType.ANY
})

nodeRegistry.registerNode({
  type: 'delay-logic',
  view: RectNode,
  model: class DelayLogicNodeModel extends BaseNodeModel {
    getDefaultText(): string {
      return '延迟'
    }

    getDefaultProperties(): Record<string, any> {
      return {
        timeout: 1000,
        units: 'milliseconds'
      }
    }

    getDefaultOutputDataType(): DataType {
      return DataType.ANY
    }

    initNodeData(data: any) {
      super.initNodeData(data)
      this.setNodeCategory('logic')
    }
  },
  category: 'logic',
  description: '延迟节点',
  outputDataType: DataType.ANY
})
