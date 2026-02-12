import LogicFlow from '@logicflow/core'
import { RectNode, DiamondNode } from '@logicflow/core'
import { BaseNodeModel, BaseDiamondNodeModel } from './base/BaseNodeModel'

export const registerCustomNodes = (lf: LogicFlow) => {
  lf.register({
    type: 'input',
    view: RectNode,
    model: class InputNodeModel extends BaseNodeModel {
      protected getDefaultText(): string {
        return '输入'
      }

      protected getDefaultProperties(): Record<string, any> {
        return {
          operation: 'identity'
        }
      }

      protected getCustomNodeStyle(): Record<string, any> {
        return {
          fill: '#f6ffed',
          stroke: '#52c41a'
        }
      }
    }
  })

  lf.register({
    type: 'process',
    view: RectNode,
    model: class ProcessNodeModel extends BaseNodeModel {
      protected getDefaultText(): string {
        return '处理'
      }

      protected getDefaultProperties(): Record<string, any> {
        return {
          operation: 'identity'
        }
      }

      protected getCustomNodeStyle(): Record<string, any> {
        return {
          fill: '#e6f7ff',
          stroke: '#1890ff'
        }
      }
    }
  })

  lf.register({
    type: 'output',
    view: RectNode,
    model: class OutputNodeModel extends BaseNodeModel {
      protected getDefaultText(): string {
        return '输出'
      }

      protected getCustomNodeStyle(): Record<string, any> {
        return {
          fill: '#f9f0ff',
          stroke: '#722ed1'
        }
      }
    }
  })

  lf.register({
    type: 'condition',
    view: DiamondNode,
    model: class ConditionNodeModel extends BaseDiamondNodeModel {
      protected getDefaultText(): string {
        return '条件'
      }

      protected getDefaultProperties(): Record<string, any> {
        return {
          condition: 'true'
        }
      }

      protected getCustomNodeStyle(): Record<string, any> {
        return {
          fill: '#fff7e6',
          stroke: '#fa8c16'
        }
      }
    }
  })
}
