import { RectNode, DiamondNode } from '@logicflow/core'
import { BaseNodeModel, BaseDiamondNodeModel } from '../base/BaseNodeModel'
import { nodeRegistry } from '../registry'

// Register custom nodes to the centralized registry
nodeRegistry.registerNode({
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
  },
  category: 'custom',
  description: '基础输入节点'
})

nodeRegistry.registerNode({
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
  },
  category: 'custom',
  description: '基础处理节点'
})

nodeRegistry.registerNode({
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
  },
  category: 'custom',
  description: '基础输出节点'
})

nodeRegistry.registerNode({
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
  },
  category: 'custom',
  description: '基础条件节点'
})
