import { describe, it, expect, vi } from 'vitest'
import { nodeRegistry } from '../registry'

// Import process nodes to register them with the registry
import '../process'

describe('Process Nodes', () => {
  it('should have process nodes registered in the registry', () => {
    const processNodes = nodeRegistry.getNodesByCategory('process')
    expect(processNodes).toHaveLength(3)
  })

  it('should register function process node with correct configuration', () => {
    const processNodes = nodeRegistry.getNodesByCategory('process')
    const functionProcessNode = processNodes.find(node => node.type === 'function-process')
    expect(functionProcessNode).toBeDefined()
    expect(functionProcessNode?.type).toBe('function-process')
  })

  it('should register template process node with correct configuration', () => {
    const processNodes = nodeRegistry.getNodesByCategory('process')
    const templateProcessNode = processNodes.find(node => node.type === 'template-process')
    expect(templateProcessNode).toBeDefined()
    expect(templateProcessNode?.type).toBe('template-process')
  })

  it('should register convert process node with correct configuration', () => {
    const processNodes = nodeRegistry.getNodesByCategory('process')
    const convertProcessNode = processNodes.find(node => node.type === 'convert-process')
    expect(convertProcessNode).toBeDefined()
    expect(convertProcessNode?.type).toBe('convert-process')
  })

  it('should register process nodes to LogicFlow correctly', () => {
    const mockLf = {
      register: vi.fn()
    }

    nodeRegistry.registerToLogicFlow({ lf: mockLf as any })

    // Verify that all process nodes were registered
    const processNodes = nodeRegistry.getNodesByCategory('process')
    processNodes.forEach(node => {
      expect(mockLf.register).toHaveBeenCalledWith({
        type: node.type,
        view: node.view,
        model: node.model
      })
    })
  })
})
