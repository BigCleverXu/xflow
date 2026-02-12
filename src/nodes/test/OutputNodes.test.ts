import { describe, it, expect, vi } from 'vitest'
import { registerOutputNodes } from '../output'

describe('Output Nodes', () => {
  it('should register output nodes without errors', () => {
    // 模拟LogicFlow实例
    const mockLf = {
      register: vi.fn()
    }

    // 测试注册函数是否能正常执行
    expect(() => registerOutputNodes(mockLf as any)).not.toThrow()

    // 验证register方法被调用了3次（HTTP请求、MQTT发布、调试输出）
    expect(mockLf.register).toHaveBeenCalledTimes(3)
  })

  it('should register HTTP request node with correct configuration', () => {
    const registeredNodes = []
    const mockLf = {
      register: config => {
        registeredNodes.push(config)
      }
    }

    registerOutputNodes(mockLf as any)

    const httpRequestNode = registeredNodes.find(node => node.type === 'http-request')
    expect(httpRequestNode).toBeDefined()
    expect(httpRequestNode.type).toBe('http-request')
  })

  it('should register MQTT output node with correct configuration', () => {
    const registeredNodes = []
    const mockLf = {
      register: config => {
        registeredNodes.push(config)
      }
    }

    registerOutputNodes(mockLf as any)

    const mqttOutputNode = registeredNodes.find(node => node.type === 'mqtt-output')
    expect(mqttOutputNode).toBeDefined()
    expect(mqttOutputNode.type).toBe('mqtt-output')
  })

  it('should register debug output node with correct configuration', () => {
    const registeredNodes = []
    const mockLf = {
      register: config => {
        registeredNodes.push(config)
      }
    }

    registerOutputNodes(mockLf as any)

    const debugOutputNode = registeredNodes.find(node => node.type === 'debug-output')
    expect(debugOutputNode).toBeDefined()
    expect(debugOutputNode.type).toBe('debug-output')
  })
})
