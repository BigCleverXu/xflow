import { describe, it, expect, vi } from 'vitest'
import { nodeRegistry } from '@/nodes/registry'

import '@/nodes/http'

describe('HTTP Nodes', () => {
  it('should have http nodes registered in the registry', () => {
    const httpNodes = nodeRegistry.getNodesByCategory('http')
    expect(httpNodes).toHaveLength(1)
  })

  it('should register HTTP node with correct configuration', () => {
    const httpNodes = nodeRegistry.getNodesByCategory('http')
    const httpNode = httpNodes.find((node) => node.type === 'http-node')
    expect(httpNode).toBeDefined()
    expect(httpNode?.type).toBe('http-node')
  })

  it('should register http nodes to LogicFlow correctly', () => {
    const mockLf = {
      register: vi.fn(),
    }

    nodeRegistry.registerToLogicFlow({ lf: mockLf as any })

    const httpNodes = nodeRegistry.getNodesByCategory('http')
    httpNodes.forEach((node) => {
      expect(mockLf.register).toHaveBeenCalledWith({
        type: node.type,
        view: node.view,
        model: node.model,
      })
    })
  })
})
