import { describe, it, expect, vi } from 'vitest'
import { nodeRegistry } from '../registry'

// Import storage nodes to register them with the registry
import '../storage'

describe('Storage Nodes', () => {
  it('should have storage nodes registered in the registry', () => {
    const storageNodes = nodeRegistry.getNodesByCategory('storage')
    expect(storageNodes).toHaveLength(3)
  })

  it('should register file storage node with correct configuration', () => {
    const storageNodes = nodeRegistry.getNodesByCategory('storage')
    const fileStorageNode = storageNodes.find(node => node.type === 'file-storage')
    expect(fileStorageNode).toBeDefined()
    expect(fileStorageNode?.type).toBe('file-storage')
  })

  it('should register database storage node with correct configuration', () => {
    const storageNodes = nodeRegistry.getNodesByCategory('storage')
    const databaseStorageNode = storageNodes.find(node => node.type === 'database-storage')
    expect(databaseStorageNode).toBeDefined()
    expect(databaseStorageNode?.type).toBe('database-storage')
  })

  it('should register context storage node with correct configuration', () => {
    const storageNodes = nodeRegistry.getNodesByCategory('storage')
    const contextStorageNode = storageNodes.find(node => node.type === 'context-storage')
    expect(contextStorageNode).toBeDefined()
    expect(contextStorageNode?.type).toBe('context-storage')
  })

  it('should register storage nodes to LogicFlow correctly', () => {
    const mockLf = {
      register: vi.fn()
    }

    nodeRegistry.registerToLogicFlow({ lf: mockLf as any })

    // Verify that all storage nodes were registered
    const storageNodes = nodeRegistry.getNodesByCategory('storage')
    storageNodes.forEach(node => {
      expect(mockLf.register).toHaveBeenCalledWith({
        type: node.type,
        view: node.view,
        model: node.model
      })
    })
  })
})
