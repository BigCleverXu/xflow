import { describe, it, expect, vi } from 'vitest'
import { nodeRegistry } from '@/nodes/registry'
import { DataType } from '@/types/model/node'

import '@/nodes/flow'

describe('Flow Nodes', () => {
  it('should have flow nodes registered in the registry', () => {
    const flowNodes = nodeRegistry.getNodesByCategory('flow')
    expect(flowNodes).toHaveLength(3)
  })

  it('should register condition node with correct configuration', () => {
    const flowNodes = nodeRegistry.getNodesByCategory('flow')
    const conditionNode = flowNodes.find(
      (node) => node.type === 'condition-node',
    )
    expect(conditionNode).toBeDefined()
    expect(conditionNode?.type).toBe('condition-node')
  })

  it('should register switch node with correct configuration', () => {
    const flowNodes = nodeRegistry.getNodesByCategory('flow')
    const switchNode = flowNodes.find((node) => node.type === 'switch-node')
    expect(switchNode).toBeDefined()
    expect(switchNode?.type).toBe('switch-node')
  })

  it('should register delay node with correct configuration', () => {
    const flowNodes = nodeRegistry.getNodesByCategory('flow')
    const delayNode = flowNodes.find((node) => node.type === 'delay-node')
    expect(delayNode).toBeDefined()
    expect(delayNode?.type).toBe('delay-node')
  })

  it('should register flow nodes to LogicFlow correctly', () => {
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

describe('Condition Node - Dual Output Ports', () => {
  const FIXED_WIDTH = 360
  const ANCHOR_Y_OFFSET = 28

  const createMockThis = (x: number, y: number) => ({
    id: 'test-condition-node',
    x,
    y,
    getDefaultWidth: () => FIXED_WIDTH,
  })

  it('should have getDefaultAnchor method that returns correct anchors', () => {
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

  it('should have output ports named "true" and "false"', () => {
    const flowNodes = nodeRegistry.getNodesByCategory('flow')
    const conditionNode = flowNodes.find(
      (node) => node.type === 'condition-node',
    )

    const ModelClass = conditionNode?.model

    const mockThis = createMockThis(100, 100)

    const anchors = (ModelClass!.prototype as any).getDefaultAnchor.call(
      mockThis,
    )
    const outputPorts = anchors.filter(
      (anchor: any) => anchor.type === 'output',
    )

    const portNames = outputPorts.map((port: any) => port.name)
    expect(portNames).toContain('true')
    expect(portNames).toContain('false')
  })

  it('should position true output port above false output port', () => {
    const flowNodes = nodeRegistry.getNodesByCategory('flow')
    const conditionNode = flowNodes.find(
      (node) => node.type === 'condition-node',
    )

    const ModelClass = conditionNode?.model

    const mockThis = createMockThis(100, 100)

    const anchors = (ModelClass!.prototype as any).getDefaultAnchor.call(
      mockThis,
    )
    const outputPorts = anchors.filter(
      (anchor: any) => anchor.type === 'output',
    )

    const truePort = outputPorts.find((port: any) => port.name === 'true')
    const falsePort = outputPorts.find((port: any) => port.name === 'false')

    expect(truePort).toBeDefined()
    expect(falsePort).toBeDefined()
    expect(truePort!.y).toBeLessThan(falsePort!.y)
  })

  it('should position output ports on the right side of the node with fixed width', () => {
    const flowNodes = nodeRegistry.getNodesByCategory('flow')
    const conditionNode = flowNodes.find(
      (node) => node.type === 'condition-node',
    )

    const ModelClass = conditionNode?.model
    const nodeX = 100

    const mockThis = createMockThis(nodeX, 100)

    const anchors = (ModelClass!.prototype as any).getDefaultAnchor.call(
      mockThis,
    )
    const outputPorts = anchors.filter(
      (anchor: any) => anchor.type === 'output',
    )

    outputPorts.forEach((port: any) => {
      expect(port.x).toBe(nodeX + FIXED_WIDTH / 2)
    })
  })

  it('should position input port on the left side of the node with fixed width', () => {
    const flowNodes = nodeRegistry.getNodesByCategory('flow')
    const conditionNode = flowNodes.find(
      (node) => node.type === 'condition-node',
    )

    const ModelClass = conditionNode?.model
    const nodeX = 100

    const mockThis = createMockThis(nodeX, 100)

    const anchors = (ModelClass!.prototype as any).getDefaultAnchor.call(
      mockThis,
    )
    const inputPorts = anchors.filter((anchor: any) => anchor.type === 'input')

    expect(inputPorts.length).toBe(1)
    expect(inputPorts[0].x).toBe(nodeX - FIXED_WIDTH / 2)
  })

  it('should use fixed Y offset for output ports regardless of node height', () => {
    const flowNodes = nodeRegistry.getNodesByCategory('flow')
    const conditionNode = flowNodes.find(
      (node) => node.type === 'condition-node',
    )

    const ModelClass = conditionNode?.model
    const nodeY = 100

    const mockThis = createMockThis(100, nodeY)

    const anchors = (ModelClass!.prototype as any).getDefaultAnchor.call(
      mockThis,
    )
    const truePort = anchors.find((anchor: any) => anchor.name === 'true')
    const falsePort = anchors.find((anchor: any) => anchor.name === 'false')

    expect(truePort!.y).toBe(nodeY - ANCHOR_Y_OFFSET)
    expect(falsePort!.y).toBe(nodeY + ANCHOR_Y_OFFSET)
  })
})
