import { describe, it, expect, vi } from 'vitest'
import LogicFlow from '@logicflow/core'
import { nodeRegistry } from '../registry'

// Import input nodes to register them with the registry
import '../input'

describe('Input Nodes', () => {
  it('should have input nodes registered in the registry', () => {
    const inputNodes = nodeRegistry.getNodesByCategory('input')
    expect(inputNodes).toHaveLength(3)
  })

  it('should register HTTP input node with correct configuration', () => {
    const inputNodes = nodeRegistry.getNodesByCategory('input')
    const httpInputNode = inputNodes.find(node => node.type === 'http-input')
    expect(httpInputNode).toBeDefined()
    expect(httpInputNode?.type).toBe('http-input')
  })

  it('should register MQTT input node with correct configuration', () => {
    const inputNodes = nodeRegistry.getNodesByCategory('input')
    const mqttInputNode = inputNodes.find(node => node.type === 'mqtt-input')
    expect(mqttInputNode).toBeDefined()
    expect(mqttInputNode?.type).toBe('mqtt-input')
  })

  it('should register inject input node with correct configuration', () => {
    const inputNodes = nodeRegistry.getNodesByCategory('input')
    const injectInputNode = inputNodes.find(node => node.type === 'inject-input')
    expect(injectInputNode).toBeDefined()
    expect(injectInputNode?.type).toBe('inject-input')
  })

  it('should register input nodes to LogicFlow correctly', () => {
    const mockLf = {
      register: vi.fn()
    }

    nodeRegistry.registerToLogicFlow({ lf: mockLf as any })

    // Verify that all input nodes were registered
    const inputNodes = nodeRegistry.getNodesByCategory('input')
    inputNodes.forEach(node => {
      expect(mockLf.register).toHaveBeenCalledWith({
        type: node.type,
        view: node.view,
        model: node.model
      })
    })
  })
})
