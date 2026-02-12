import { describe, it, expect, vi } from 'vitest'
import { nodeRegistry } from '../registry'

// Import logic nodes to register them with the registry
import '../logic'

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
