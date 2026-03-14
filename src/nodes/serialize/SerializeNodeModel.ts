import { BaseHtmlNodeModel } from '@/nodes/base/BaseHtmlNodeModel'
import { nodeRegistry } from '@/nodes/registry'
import { DataType, type OutputProperty } from '@/types/model/node'
import { SerializeNodeView } from './views'

class SerializeNodeModel extends BaseHtmlNodeModel {
  getDefaultText(): string {
    return '序列化'
  }

  getDefaultProperties(): Record<string, any> {
    return {
      inputValue: {
        valueType: 'node',
        sourceNodeId: undefined,
        sourceFieldPath: undefined,
        fixedValue: undefined,
      },
    }
  }

  getDefaultOutputDataType(): DataType {
    return DataType.OBJECT
  }

  getOutputProperties(): OutputProperty[] {
    return [
      {
        id: `${this.id}_outputData`,
        name: 'outputData',
        type: DataType.STRING,
        required: false,
      },
    ]
  }

  initNodeData(data: any) {
    super.initNodeData(data)
    this.setNodeCategory('data')
    this._outputProperties = this.getOutputProperties()
    this.properties = {
      ...this.properties,
      outputProperties: this._outputProperties,
    }
  }
}

nodeRegistry.registerNode({
  type: 'serialize-node',
  view: SerializeNodeView,
  model: SerializeNodeModel,
  category: 'data',
  description: '序列化节点',
  outputDataType: DataType.OBJECT,
})

export { SerializeNodeModel }
