import { describe, it, expect, vi } from 'vitest'
import { registerProcessNodes } from '../process'

describe('Process Nodes', () => {
  it('should register process nodes without errors', () => {
    // 模拟LogicFlow实例
    const mockLf = {
      register: vi.fn()
    }

    // 测试注册函数是否能正常执行
    expect(() => registerProcessNodes(mockLf as any)).not.toThrow()

    // 验证register方法被调用了3次（函数处理、模板处理、转换处理）
    expect(mockLf.register).toHaveBeenCalledTimes(3)
  })

  it('should register function process node with correct configuration', () => {
    const registeredNodes = []
    const mockLf = {
      register: config => {
        registeredNodes.push(config)
      }
    }

    registerProcessNodes(mockLf as any)

    const functionProcessNode = registeredNodes.find(node => node.type === 'function-process')
    expect(functionProcessNode).toBeDefined()
    expect(functionProcessNode.type).toBe('function-process')
  })

  it('should register template process node with correct configuration', () => {
    const registeredNodes = []
    const mockLf = {
      register: config => {
        registeredNodes.push(config)
      }
    }

    registerProcessNodes(mockLf as any)

    const templateProcessNode = registeredNodes.find(node => node.type === 'template-process')
    expect(templateProcessNode).toBeDefined()
    expect(templateProcessNode.type).toBe('template-process')
  })

  it('should register convert process node with correct configuration', () => {
    const registeredNodes = []
    const mockLf = {
      register: config => {
        registeredNodes.push(config)
      }
    }

    registerProcessNodes(mockLf as any)

    const convertProcessNode = registeredNodes.find(node => node.type === 'convert-process')
    expect(convertProcessNode).toBeDefined()
    expect(convertProcessNode.type).toBe('convert-process')
  })
})
