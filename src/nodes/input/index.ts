import { RectNode } from '@logicflow/core'
import { BaseNodeModel } from '../base/BaseNodeModel'
import { nodeRegistry } from '../registry'
import { DataType } from '@/types/model/node'

nodeRegistry.registerNode({
  type: 'http-input',
  view: RectNode,
  model: class HttpInputNodeModel extends BaseNodeModel {
    getDefaultText(): string {
      return 'HTTP输入'
    }

    getDefaultProperties(): Record<string, any> {
      return {
        method: 'GET',
        path: '/api/data',
        port: 1880
      }
    }

    getDefaultOutputDataType(): DataType {
      return DataType.OBJECT
    }

    getCustomNodeStyle(): Record<string, any> {
      return {
        fill: '#f6ffed',
        stroke: '#52c41a'
      }
    }
  },
  category: 'input',
  description: 'HTTP输入节点',
  outputDataType: DataType.OBJECT
})

nodeRegistry.registerNode({
  type: 'mqtt-input',
  view: RectNode,
  model: class MqttInputNodeModel extends BaseNodeModel {
    getDefaultText(): string {
      return 'MQTT订阅'
    }

    getDefaultProperties(): Record<string, any> {
      return {
        broker: 'mqtt://localhost:1883',
        topic: 'sensors/#',
        qos: 0
      }
    }

    getDefaultOutputDataType(): DataType {
      return DataType.OBJECT
    }

    getCustomNodeStyle(): Record<string, any> {
      return {
        fill: '#f6ffed',
        stroke: '#52c41a'
      }
    }
  },
  category: 'input',
  description: 'MQTT订阅节点',
  outputDataType: DataType.OBJECT
})

nodeRegistry.registerNode({
  type: 'inject-input',
  view: RectNode,
  model: class InjectInputNodeModel extends BaseNodeModel {
    getDefaultText(): string {
      return '定时器'
    }

    getDefaultProperties(): Record<string, any> {
      return {
        interval: 1000,
        payload: '{}'
      }
    }

    getDefaultOutputDataType(): DataType {
      return DataType.ANY
    }

    getCustomNodeStyle(): Record<string, any> {
      return {
        fill: '#f6ffed',
        stroke: '#52c41a'
      }
    }
  },
  category: 'input',
  description: '定时器输入节点',
  outputDataType: DataType.ANY
})
