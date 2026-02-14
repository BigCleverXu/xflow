import { RectNode, DiamondNode } from '@logicflow/core'
import { BaseNodeModel, BaseDiamondNodeModel } from '../base/BaseNodeModel'
import { nodeRegistry } from '../registry'
import { DataType } from '@/types/model/node'

nodeRegistry.registerNode({
  type: 'condition-logic',
  view: DiamondNode,
  model: class ConditionLogicNodeModel extends BaseDiamondNodeModel {
    protected getDefaultText(): string {
      return '条件判断'
    }

    protected getDefaultProperties(): Record<string, any> {
      return {
        condition: 'msg.payload',
        output: 'boolean'
      }
    }

    protected getDefaultOutputDataType(): DataType {
      return DataType.BOOLEAN
    }

    protected getCustomNodeStyle(): Record<string, any> {
      return {
        fill: '#fff7e6',
        stroke: '#fa8c16',
        strokeWidth: 2,
        fontSize: 14
      }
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
    protected getDefaultText(): string {
      return '开关'
    }

    protected getDefaultProperties(): Record<string, any> {
      return {
        property: 'payload',
        cases: '{}'
      }
    }

    protected getDefaultOutputDataType(): DataType {
      return DataType.ANY
    }

    protected getCustomNodeStyle(): Record<string, any> {
      return {
        fill: '#fff7e6',
        stroke: '#fa8c16'
      }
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
    protected getDefaultText(): string {
      return '延迟'
    }

    protected getDefaultProperties(): Record<string, any> {
      return {
        timeout: 1000,
        units: 'milliseconds'
      }
    }

    protected getDefaultOutputDataType(): DataType {
      return DataType.ANY
    }

    protected getCustomNodeStyle(): Record<string, any> {
      return {
        fill: '#fff7e6',
        stroke: '#fa8c16'
      }
    }
  },
  category: 'logic',
  description: '延迟节点',
  outputDataType: DataType.ANY
})
