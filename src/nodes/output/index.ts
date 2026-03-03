import { BaseHtmlNodeModel } from '@/nodes/base/BaseHtmlNodeModel'
import { nodeRegistry } from '@/nodes/registry'
import { DataType, type OutputProperty } from '@/types/model/node'
import { HttpRequestNodeView } from './views'
import { NODE_TYPE_CATEGORIES } from '@/config/nodeTypes'

class HttpRequestNodeModel extends BaseHtmlNodeModel {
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

  getOutputProperties(): OutputProperty[] {
    return [
      {
        id: `${this.id}_data`,
        name: 'data',
        type: DataType.STRING,
        required: false
      },
      {
        id: `${this.id}_headers`,
        name: 'headers',
        type: DataType.STRING,
        required: false
      },
      {
        id: `${this.id}_status`,
        name: 'status',
        type: DataType.NUMBER,
        required: false
      }
    ]
  }

  initNodeData(data: any) {
    super.initNodeData(data)
    this.setNodeCategory('output')
    this._outputProperties = this.getOutputProperties()
    this.properties = {
      ...this.properties,
      outputProperties: this._outputProperties
    }
  }
}

nodeRegistry.registerNode({
  type: 'http-request',
  view: HttpRequestNodeView,
  model: HttpRequestNodeModel,
  category: NODE_TYPE_CATEGORIES['http-request'],
  description: 'HTTP请求节点',
  outputDataType: DataType.OBJECT
})

export { HttpRequestNodeModel }
export * from './views'
