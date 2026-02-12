import { describe, it, expect, vi } from 'vitest'
import { registerInputNodes } from '../input'

describe('Input Nodes', () => {
  it('should register input nodes without errors', () => {
    // 模拟LogicFlow实例
    const mockLf = {
      register: vi.fn()
    }

    // 测试注册函数是否能正常执行
    expect(() => registerInputNodes(mockLf as any)).not.toThrow()

    // 验证register方法被调用了3次（HTTP输入、MQTT订阅、定时器）
    expect(mockLf.register).toHaveBeenCalledTimes(3)
  })

  it('should register HTTP input node with correct configuration', () => {
    const registeredNodes = []
    const mockLf = {
      register: config => {
        registeredNodes.push(config)
      }
    }

    registerInputNodes(mockLf as any)

    const httpInputNode = registeredNodes.find(node => node.type === 'http-input')
    expect(httpInputNode).toBeDefined()
    expect(httpInputNode.type).toBe('http-input')
  })

  it('should register MQTT input node with correct configuration', () => {
    const registeredNodes = []
    const mockLf = {
      register: config => {
        registeredNodes.push(config)
      }
    }

    registerInputNodes(mockLf as any)

    const mqttInputNode = registeredNodes.find(node => node.type === 'mqtt-input')
    expect(mqttInputNode).toBeDefined()
    expect(mqttInputNode.type).toBe('mqtt-input')
  })

  it('should register inject input node with correct configuration', () => {
    const registeredNodes = []
    const mockLf = {
      register: config => {
        registeredNodes.push(config)
      }
    }

    registerInputNodes(mockLf as any)

    const injectInputNode = registeredNodes.find(node => node.type === 'inject-input')
    expect(injectInputNode).toBeDefined()
    expect(injectInputNode.type).toBe('inject-input')
  })
})
