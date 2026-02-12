import LogicFlow from '@logicflow/core'
import { RectNode } from '@logicflow/core'
import { BaseNodeModel } from '../base/BaseNodeModel'

export const registerInputNodes = (lf: LogicFlow) => {
  // HTTP输入节点
  lf.register({
    type: 'http-input',
    view: RectNode,
    model: class HttpInputNodeModel extends BaseNodeModel {
      protected getDefaultText(): string {
        return 'HTTP输入'
      }

      protected getDefaultProperties(): Record<string, any> {
        return {
          method: 'GET',
          path: '/api/data',
          port: 1880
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

  // MQTT订阅节点
  lf.register({
    type: 'mqtt-input',
    view: RectNode,
    model: class MqttInputNodeModel extends BaseNodeModel {
      protected getDefaultText(): string {
        return 'MQTT订阅'
      }

      protected getDefaultProperties(): Record<string, any> {
        return {
          broker: 'mqtt://localhost:1883',
          topic: 'sensors/#',
          qos: 0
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

  // 定时器输入节点
  lf.register({
    type: 'inject-input',
    view: RectNode,
    model: class InjectInputNodeModel extends BaseNodeModel {
      protected getDefaultText(): string {
        return '定时器'
      }

      protected getDefaultProperties(): Record<string, any> {
        return {
          interval: 1000,
          payload: '{}'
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
}
