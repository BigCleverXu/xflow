import { describe, it, expect, vi } from 'vitest'
import { nodeRegistry } from '@/nodes/registry'

// Import output nodes to register them with the registry
import '@/nodes/output'

describe('Output Nodes', () => {
  it('should have output nodes registered in the registry', () => {
    const outputNodes = nodeRegistry.getNodesByCategory('output')
    expect(outputNodes).toHaveLength(1)
  })

  it('should register HTTP request node with correct configuration', () => {
    const outputNodes = nodeRegistry.getNodesByCategory('output')
    const httpRequestNode = outputNodes.find(node => node.type === 'http-request')
    expect(httpRequestNode).toBeDefined()
    expect(httpRequestNode?.type).toBe('http-request')
  })

  it('should register output nodes to LogicFlow correctly', () => {
    const mockLf = {
      register: vi.fn()
    }

    nodeRegistry.registerToLogicFlow({ lf: mockLf as any })

    const outputNodes = nodeRegistry.getNodesByCategory('output')
    outputNodes.forEach(node => {
      expect(mockLf.register).toHaveBeenCalledWith({
        type: node.type,
        view: node.view,
        model: node.model
      })
    })
  })
})
