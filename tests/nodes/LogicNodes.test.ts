import { describe, it, expect, vi } from 'vitest'
import { nodeRegistry } from '@/nodes/registry'
import { DataType } from '@/types/model/node'

// Import logic nodes to register them with the registry
import '@/nodes/logic'

describe('Logic Nodes', () => {
  it('should have logic nodes registered in the registry', () => {
    const logicNodes = nodeRegistry.getNodesByCategory('logic')
    expect(logicNodes).toHaveLength(3)
  })

  it('should register condition logic node with correct configuration', () => {
    const logicNodes = nodeRegistry.getNodesByCategory('logic')
    const conditionLogicNode = logicNodes.find(node => node.type === 'condition-logic')
    expect(conditionLogicNode).toBeDefined()
    expect(conditionLogicNode?.type).toBe('condition-logic')
  })

  it('should register switch logic node with correct configuration', () => {
    const logicNodes = nodeRegistry.getNodesByCategory('logic')
    const switchLogicNode = logicNodes.find(node => node.type === 'switch-logic')
    expect(switchLogicNode).toBeDefined()
    expect(switchLogicNode?.type).toBe('switch-logic')
  })

  it('should register delay logic node with correct configuration', () => {
    const logicNodes = nodeRegistry.getNodesByCategory('logic')
    const delayLogicNode = logicNodes.find(node => node.type === 'delay-logic')
    expect(delayLogicNode).toBeDefined()
    expect(delayLogicNode?.type).toBe('delay-logic')
  })

  it('should register logic nodes to LogicFlow correctly', () => {
    const mockLf = {
      register: vi.fn()
    }

    nodeRegistry.registerToLogicFlow({ lf: mockLf as any })

    // Verify that all logic nodes were registered
    const logicNodes = nodeRegistry.getNodesByCategory('logic')
    logicNodes.forEach(node => {
      expect(mockLf.register).toHaveBeenCalledWith({
        type: node.type,
        view: node.view,
        model: node.model
      })
    })
  })
})

describe('Condition Logic Node - Dual Output Ports', () => {
  const FIXED_WIDTH = 360
  const ANCHOR_Y_OFFSET = 28

  const createMockThis = (x: number, y: number) => ({
    id: 'test-condition-node',
    x,
    y,
    getDefaultWidth: () => FIXED_WIDTH
  })

  it('should have getDefaultAnchor method that returns correct anchors', () => {
    const logicNodes = nodeRegistry.getNodesByCategory('logic')
    const conditionLogicNode = logicNodes.find(node => node.type === 'condition-logic')
    
    const ModelClass = conditionLogicNode?.model
    expect(ModelClass).toBeDefined()
    
    const mockThis = createMockThis(100, 100)
    
    const proto = ModelClass!.prototype as any
    const anchors = proto.getDefaultAnchor.call(mockThis)
    
    expect(anchors).toBeDefined()
    expect(Array.isArray(anchors)).toBe(true)
    expect(anchors.length).toBe(3)
    
    const inputPorts = anchors.filter((anchor: any) => anchor.type === 'input')
    const outputPorts = anchors.filter((anchor: any) => anchor.type === 'output')
    
    expect(inputPorts.length).toBe(1)
    expect(outputPorts.length).toBe(2)
  })

  it('should have output ports named "true" and "false"', () => {
    const logicNodes = nodeRegistry.getNodesByCategory('logic')
    const conditionLogicNode = logicNodes.find(node => node.type === 'condition-logic')
    
    const ModelClass = conditionLogicNode?.model
    
    const mockThis = createMockThis(100, 100)
    
    const anchors = (ModelClass!.prototype as any).getDefaultAnchor.call(mockThis)
    const outputPorts = anchors.filter((anchor: any) => anchor.type === 'output')
    
    const portNames = outputPorts.map((port: any) => port.name)
    expect(portNames).toContain('true')
    expect(portNames).toContain('false')
  })

  it('should position true output port above false output port', () => {
    const logicNodes = nodeRegistry.getNodesByCategory('logic')
    const conditionLogicNode = logicNodes.find(node => node.type === 'condition-logic')
    
    const ModelClass = conditionLogicNode?.model
    
    const mockThis = createMockThis(100, 100)
    
    const anchors = (ModelClass!.prototype as any).getDefaultAnchor.call(mockThis)
    const outputPorts = anchors.filter((anchor: any) => anchor.type === 'output')
    
    const truePort = outputPorts.find((port: any) => port.name === 'true')
    const falsePort = outputPorts.find((port: any) => port.name === 'false')
    
    expect(truePort).toBeDefined()
    expect(falsePort).toBeDefined()
    expect(truePort!.y).toBeLessThan(falsePort!.y)
  })

  it('should position output ports on the right side of the node with fixed width', () => {
    const logicNodes = nodeRegistry.getNodesByCategory('logic')
    const conditionLogicNode = logicNodes.find(node => node.type === 'condition-logic')
    
    const ModelClass = conditionLogicNode?.model
    const nodeX = 100
    
    const mockThis = createMockThis(nodeX, 100)
    
    const anchors = (ModelClass!.prototype as any).getDefaultAnchor.call(mockThis)
    const outputPorts = anchors.filter((anchor: any) => anchor.type === 'output')
    
    outputPorts.forEach((port: any) => {
      expect(port.x).toBe(nodeX + FIXED_WIDTH / 2)
    })
  })

  it('should position input port on the left side of the node with fixed width', () => {
    const logicNodes = nodeRegistry.getNodesByCategory('logic')
    const conditionLogicNode = logicNodes.find(node => node.type === 'condition-logic')
    
    const ModelClass = conditionLogicNode?.model
    const nodeX = 100
    
    const mockThis = createMockThis(nodeX, 100)
    
    const anchors = (ModelClass!.prototype as any).getDefaultAnchor.call(mockThis)
    const inputPorts = anchors.filter((anchor: any) => anchor.type === 'input')
    
    expect(inputPorts.length).toBe(1)
    expect(inputPorts[0].x).toBe(nodeX - FIXED_WIDTH / 2)
  })

  it('should use fixed Y offset for output ports regardless of node height', () => {
    const logicNodes = nodeRegistry.getNodesByCategory('logic')
    const conditionLogicNode = logicNodes.find(node => node.type === 'condition-logic')
    
    const ModelClass = conditionLogicNode?.model
    const nodeY = 100
    
    const mockThis = createMockThis(100, nodeY)
    
    const anchors = (ModelClass!.prototype as any).getDefaultAnchor.call(mockThis)
    const truePort = anchors.find((anchor: any) => anchor.name === 'true')
    const falsePort = anchors.find((anchor: any) => anchor.name === 'false')
    
    expect(truePort!.y).toBe(nodeY - ANCHOR_Y_OFFSET)
    expect(falsePort!.y).toBe(nodeY + ANCHOR_Y_OFFSET)
  })
})
