import { describe, it, expect, vi } from 'vitest'
import { registerLogicNodes } from '../logic'

describe('Logic Nodes', () => {
  it('should register logic nodes without errors', () => {
    // 模拟LogicFlow实例
    const mockLf = {
      register: vi.fn()
    }

    // 测试注册函数是否能正常执行
    expect(() => registerLogicNodes(mockLf as any)).not.toThrow()

    // 验证register方法被调用了3次（条件判断、开关、延迟）
    expect(mockLf.register).toHaveBeenCalledTimes(3)
  })

  it('should register condition logic node with correct configuration', () => {
    const registeredNodes = []
    const mockLf = {
      register: config => {
        registeredNodes.push(config)
      }
    }

    registerLogicNodes(mockLf as any)

    const conditionLogicNode = registeredNodes.find(node => node.type === 'condition-logic')
    expect(conditionLogicNode).toBeDefined()
    expect(conditionLogicNode.type).toBe('condition-logic')
  })

  it('should register switch logic node with correct configuration', () => {
    const registeredNodes = []
    const mockLf = {
      register: config => {
        registeredNodes.push(config)
      }
    }

    registerLogicNodes(mockLf as any)

    const switchLogicNode = registeredNodes.find(node => node.type === 'switch-logic')
    expect(switchLogicNode).toBeDefined()
    expect(switchLogicNode.type).toBe('switch-logic')
  })

  it('should register delay logic node with correct configuration', () => {
    const registeredNodes = []
    const mockLf = {
      register: config => {
        registeredNodes.push(config)
      }
    }

    registerLogicNodes(mockLf as any)

    const delayLogicNode = registeredNodes.find(node => node.type === 'delay-logic')
    expect(delayLogicNode).toBeDefined()
    expect(delayLogicNode.type).toBe('delay-logic')
  })
})
