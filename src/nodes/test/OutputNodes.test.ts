import { describe, it, expect, vi } from 'vitest'
import { nodeRegistry } from '../registry'

// Import output nodes to register them with the registry
import '../output'

describe('Output Nodes', () => {
  it('should have output nodes registered in the registry', () => {
    const outputNodes = nodeRegistry.getNodesByCategory('output')
    expect(outputNodes).toHaveLength(3)
  })

  it('should register HTTP request node with correct configuration', () => {
    const outputNodes = nodeRegistry.getNodesByCategory('output')
    const httpRequestNode = outputNodes.find(node => node.type === 'http-request')
    expect(httpRequestNode).toBeDefined()
    expect(httpRequestNode?.type).toBe('http-request')
  })

  it('should register MQTT output node with correct configuration', () => {
    const outputNodes = nodeRegistry.getNodesByCategory('output')
    const mqttOutputNode = outputNodes.find(node => node.type === 'mqtt-output')
    expect(mqttOutputNode).toBeDefined()
    expect(mqttOutputNode?.type).toBe('mqtt-output')
  })

  it('should register debug output node with correct configuration', () => {
    const outputNodes = nodeRegistry.getNodesByCategory('output')
    const debugOutputNode = outputNodes.find(node => node.type === 'debug-output')
    expect(debugOutputNode).toBeDefined()
    expect(debugOutputNode?.type).toBe('debug-output')
  })

  it('should register output nodes to LogicFlow correctly', () => {
    const mockLf = {
      register: vi.fn()
    }

    nodeRegistry.registerToLogicFlow({ lf: mockLf as any })

    // Verify that all output nodes were registered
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
