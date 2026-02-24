import { RectNode } from '@logicflow/core'
import { BaseNodeModel } from '../base/BaseNodeModel'
import { nodeRegistry } from '../registry'
import { DataType } from '@/types/model/node'

nodeRegistry.registerNode({
  type: 'http-request',
  view: RectNode,
  model: class HttpRequestNodeModel extends BaseNodeModel {
    getDefaultText(): string {
      return 'HTTP请求'
    }

    getDefaultProperties(): Record<string, any> {
      return {
        method: 'GET',
        url: 'https://jsonplaceholder.typicode.com/todos/1',
        headers: '{}',
        body: '',
        timeout: 5000
      }
    }

    getDefaultOutputDataType(): DataType {
      return DataType.OBJECT
    }

    initNodeData(data: any) {
      super.initNodeData(data)
      this.setNodeCategory('output')
    }
  },
  category: 'output',
  description: 'HTTP请求节点',
  outputDataType: DataType.OBJECT
})
