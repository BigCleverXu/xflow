import { describe, it, expect, vi } from 'vitest'
import { nodeRegistry } from '@/nodes/registry'

import '@/nodes/http'

describe('HTTP 节点', () => {
  it('应该在注册表中注册 HTTP 节点', () => {
    const httpNodes = nodeRegistry.getNodesByCategory('http')
    expect(httpNodes).toHaveLength(1)
  })

  it('应该正确注册 HTTP 节点配置', () => {
    const httpNodes = nodeRegistry.getNodesByCategory('http')
    const httpNode = httpNodes.find((node) => node.type === 'http-node')
    expect(httpNode).toBeDefined()
    expect(httpNode?.type).toBe('http-node')
  })

  it('应该正确注册 HTTP 节点到 LogicFlow', () => {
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
