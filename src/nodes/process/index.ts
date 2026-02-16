import { RectNode } from '@logicflow/core'
import { BaseNodeModel } from '../base/BaseNodeModel'
import { nodeRegistry } from '../registry'
import { DataType } from '@/types/model/node'

nodeRegistry.registerNode({
  type: 'function-process',
  view: RectNode,
  model: class FunctionProcessNodeModel extends BaseNodeModel {
    getDefaultText(): string {
      return '函数处理'
    }

    getDefaultProperties(): Record<string, any> {
      return {
        function: 'return msg.payload',
        timeout: 5000
      }
    }

    getDefaultOutputDataType(): DataType {
      return DataType.ANY
    }

    initNodeData(data: any) {
      super.initNodeData(data)
      this.setNodeCategory('process')
    }
  },
  category: 'process',
  description: '函数处理节点',
  outputDataType: DataType.ANY
})

nodeRegistry.registerNode({
  type: 'template-process',
  view: RectNode,
  model: class TemplateProcessNodeModel extends BaseNodeModel {
    getDefaultText(): string {
      return '模板处理'
    }

    getDefaultProperties(): Record<string, any> {
      return {
        template: '{{msg.payload}}',
        format: 'mustache'
      }
    }

    getDefaultOutputDataType(): DataType {
      return DataType.STRING
    }

    initNodeData(data: any) {
      super.initNodeData(data)
      this.setNodeCategory('process')
    }
  },
  category: 'process',
  description: '模板处理节点',
  outputDataType: DataType.STRING
})

nodeRegistry.registerNode({
  type: 'convert-process',
  view: RectNode,
  model: class ConvertProcessNodeModel extends BaseNodeModel {
    getDefaultText(): string {
      return '转换处理'
    }

    getDefaultProperties(): Record<string, any> {
      return {
        operation: 'toString',
        encoding: 'utf8'
      }
    }

    getDefaultOutputDataType(): DataType {
      return DataType.ANY
    }

    initNodeData(data: any) {
      super.initNodeData(data)
      this.setNodeCategory('process')
    }
  },
  category: 'process',
  description: '转换处理节点',
  outputDataType: DataType.ANY
})
