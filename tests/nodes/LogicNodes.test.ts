import { describe, it, expect, vi } from 'vitest'
import { nodeRegistry } from '@/nodes/registry'

import '@/nodes/flow'

describe('流程节点', () => {
  it('应该在注册表中注册流程节点', () => {
    const flowNodes = nodeRegistry.getNodesByCategory('flow')
    expect(flowNodes).toHaveLength(3)
  })

  it('应该正确注册条件节点配置', () => {
    const flowNodes = nodeRegistry.getNodesByCategory('flow')
    const conditionNode = flowNodes.find(
      (node) => node.type === 'condition-node',
    )
    expect(conditionNode).toBeDefined()
    expect(conditionNode?.type).toBe('condition-node')
  })

  it('应该正确注册开关节点配置', () => {
    const flowNodes = nodeRegistry.getNodesByCategory('flow')
    const switchNode = flowNodes.find((node) => node.type === 'switch-node')
    expect(switchNode).toBeDefined()
    expect(switchNode?.type).toBe('switch-node')
  })

  it('应该正确注册延迟节点配置', () => {
    const flowNodes = nodeRegistry.getNodesByCategory('flow')
    const delayNode = flowNodes.find((node) => node.type === 'delay-node')
    expect(delayNode).toBeDefined()
    expect(delayNode?.type).toBe('delay-node')
  })

  it('应该正确注册流程节点到 LogicFlow', () => {
    const mockLf = {
      register: vi.fn(),
    }

    nodeRegistry.registerToLogicFlow({ lf: mockLf as any })

    const flowNodes = nodeRegistry.getNodesByCategory('flow')
    flowNodes.forEach((node) => {
      expect(mockLf.register).toHaveBeenCalledWith({
        type: node.type,
        view: node.view,
        model: node.model,
      })
    })
  })
})

describe('条件节点 - 双输出端口', () => {
  const FIXED_WIDTH = 360
  const ANCHOR_Y_OFFSET = 28

  const createMockThis = (x: number, y: number) => ({
    id: 'test-condition-node',
    x,
    y,
    getDefaultWidth: () => FIXED_WIDTH,
  })

  it('应该有 getDefaultAnchor 方法返回正确的锚点', () => {
    const flowNodes = nodeRegistry.getNodesByCategory('flow')
    const conditionNode = flowNodes.find(
      (node) => node.type === 'condition-node',
    )

    const ModelClass = conditionNode?.model
    expect(ModelClass).toBeDefined()

    const mockThis = createMockThis(100, 100)

    const proto = ModelClass!.prototype as any
    const anchors = proto.getDefaultAnchor.call(mockThis)

    expect(anchors).toBeDefined()
    expect(Array.isArray(anchors)).toBe(true)
    expect(anchors.length).toBe(3)

    const inputPorts = anchors.filter((anchor: any) => anchor.type === 'input')
    const outputPorts = anchors.filter(
      (anchor: any) => anchor.type === 'output',
    )

    expect(inputPorts.length).toBe(1)
    expect(outputPorts.length).toBe(2)
  })

  it('应该有命名为 "true" 和 "false" 的输出端口', () => {
    const flowNodes = nodeRegistry.getNodesByCategory('flow')
    const conditionNode = flowNodes.find(
      (node) => node.type === 'condition-node',
    )

    const ModelClass = conditionNode?.model

    const mockThis = createMockThis(100, 100)

    const proto = ModelClass!.prototype as any
    const anchors = proto.getDefaultAnchor.call(mockThis)

    const outputPorts = anchors.filter(
      (anchor: any) => anchor.type === 'output',
    )

    expect(outputPorts.length).toBe(2)
    const outputAnchor0 = outputPorts.find(
      (a: any) => yPosition(a) === 100 - ANCHOR_Y_OFFSET,
    )
    const outputAnchor1 = outputPorts.find(
      (a: any) => yPosition(a) === 100 + ANCHOR_Y_OFFSET,
    )

    expect(outputAnchor0).toBeDefined()
    expect(outputAnchor1).toBeDefined()
  })
})

function yPosition(anchor: any) {
  return anchor.y
}
