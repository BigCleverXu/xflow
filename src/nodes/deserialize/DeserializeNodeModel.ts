import { BaseHtmlNodeModel } from '@/nodes/base/BaseHtmlNodeModel'
import {
  DataType,
  type OutputProperty,
  type OutputTypeConfig,
  type OutputTypeProperty,
} from '@/types/model/node'
import { generateId } from '@/utils/typeUtils'

function convertPropertyToOutputProperty(
  prop: OutputTypeProperty,
  parentId: string,
): OutputProperty {
  const outputProp: OutputProperty = {
    id: `${parentId}_${prop.id}`,
    name: prop.name,
    type: prop.type,
  }
  if (prop.children && prop.children.length > 0) {
    outputProp.children = prop.children.map((child) =>
      convertPropertyToOutputProperty(child, outputProp.id),
    )
  }
  return outputProp
}

function createDefaultOutputTypeConfig(): OutputTypeConfig {
  return {
    properties: [
      {
        id: generateId('prop'),
        name: 'outputData',
        type: DataType.OBJECT,
      },
    ],
  }
}

class DeserializeNodeModel extends BaseHtmlNodeModel {
  getDefaultText(): string {
    return '反序列化'
  }

  getDefaultProperties(): Record<string, any> {
    return {
      inputValue: {
        valueType: 'node',
        sourceNodeId: undefined,
        sourceFieldPath: undefined,
        fixedValue: undefined,
      },
      outputTypeConfig: createDefaultOutputTypeConfig(),
    }
  }

  getDefaultOutputDataType(): DataType {
    const config = this.properties?.outputTypeConfig as OutputTypeConfig
    if (config?.properties?.length) {
      return config.properties[0].type
    }
    return DataType.OBJECT
  }

  getOutputProperties(): OutputProperty[] {
    const config = this.properties?.outputTypeConfig as OutputTypeConfig

    if (!config || !config.properties || config.properties.length === 0) {
      return [
        {
          id: `${this.id}_outputData`,
          name: 'outputData',
          type: DataType.OBJECT,
        },
      ]
    }

    return config.properties.map((prop) =>
      convertPropertyToOutputProperty(prop, this.id),
    )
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

export { DeserializeNodeModel }
