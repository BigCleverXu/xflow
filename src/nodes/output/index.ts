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

    getCustomNodeStyle(): Record<string, any> {
      return {
        fill: '#f9f0ff',
        stroke: '#722ed1'
      }
    }
  },
  category: 'output',
  description: 'HTTP请求节点',
  outputDataType: DataType.OBJECT
})

nodeRegistry.registerNode({
  type: 'mqtt-output',
  view: RectNode,
  model: class MqttOutputNodeModel extends BaseNodeModel {
    getDefaultText(): string {
      return 'MQTT发布'
    }

    getDefaultProperties(): Record<string, any> {
      return {
        broker: 'mqtt://localhost:1883',
        topic: 'commands/',
        qos: 0,
        retain: false
      }
    }

    getDefaultOutputDataType(): DataType {
      return DataType.ANY
    }

    getCustomNodeStyle(): Record<string, any> {
      return {
        fill: '#f9f0ff',
        stroke: '#722ed1'
      }
    }
  },
  category: 'output',
  description: 'MQTT发布节点',
  outputDataType: DataType.ANY
})

nodeRegistry.registerNode({
  type: 'debug-output',
  view: RectNode,
  model: class DebugOutputNodeModel extends BaseNodeModel {
    getDefaultText(): string {
      return '调试输出'
    }

    getDefaultProperties(): Record<string, any> {
      return {
        format: 'auto',
        active: true
      }
    }

    getDefaultOutputDataType(): DataType {
      return DataType.ANY
    }

    getCustomNodeStyle(): Record<string, any> {
      return {
        fill: '#f9f0ff',
        stroke: '#722ed1'
      }
    }
  },
  category: 'output',
  description: '调试输出节点',
  outputDataType: DataType.ANY
})
