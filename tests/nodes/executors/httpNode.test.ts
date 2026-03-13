import { describe, it, expect, vi, beforeEach } from 'vitest'
import { executeHttpNode } from '@/nodes/executors/nodes/httpNode'
import type { NodeExecutionContext } from '@/types/executor'

const mockGetNodeOutput = vi.fn()
const mockExecutionStore = {
  getNodeOutput: mockGetNodeOutput,
}

const mockFlowStore = {}

vi.mock('@/nodes/executors/utils', () => ({
  getExecutionStore: () => mockExecutionStore,
  getFlowStore: () => mockFlowStore,
  getNodeText: vi.fn(() => 'HTTP请求'),
  getNestedValue: vi.fn((obj, path) => {
    const keys = path.split('.')
    let result = obj
    for (const key of keys) {
      result = result?.[key]
    }
    return result
  }),
}))

vi.mock('@/nodes/auth', () => ({
  ReplayProtection: vi.fn().mockImplementation(() => ({
    generateProtectedHeaders: () => ({
      'X-Timestamp': '123456',
      'X-Nonce': 'abc123',
    }),
  })),
}))

const mockFetch = vi.fn()
global.fetch = mockFetch

describe('executeHttpNode', () => {
  const createMockContext = (
    properties: Record<string, any>,
  ): NodeExecutionContext => {
    return {
      nodeId: 'http-node-1',
      nodeType: 'http-node',
      properties,
      inputData: {},
      executionId: 'exec-1',
      traceId: 'trace-1',
      workflowId: 'workflow-1',
      versionNumber: 1,
    } as any
  }

  beforeEach(() => {
    vi.clearAllMocks()
    mockGetNodeOutput.mockReturnValue(undefined)
    mockFetch.mockReset()
  })

  describe('基本HTTP请求', () => {
    it('应该执行GET请求', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        statusText: 'OK',
        headers: new Headers({ 'content-type': 'application/json' }),
        text: async () => JSON.stringify({ data: 'test' }),
      })

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/test',
      })

      const result = await executeHttpNode(context)

      expect(result.success).toBe(true)
      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/test',
        expect.objectContaining({
          method: 'GET',
        }),
      )
    })

    it('应该执行POST请求', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 201,
        statusText: 'Created',
        headers: new Headers(),
        text: async () => JSON.stringify({ id: 1 }),
      })

      const context = createMockContext({
        method: 'POST',
        url: 'https://api.example.com/test',
        bodyParams: [{ key: 'name', valueType: 'fixed', fixedValue: 'test' }],
      })

      const result = await executeHttpNode(context)

      expect(result.success).toBe(true)
      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/test',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ name: 'test' }),
        }),
      )
    })

    it('应该处理HTTP错误', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
        headers: new Headers(),
        text: async () => 'Not Found',
      })

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/notfound',
      })

      const result = await executeHttpNode(context)

      expect(result.success).toBe(false)
      expect(result.error).toBe('404 Not Found')
    })

    it('应该处理网络错误', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'))

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/test',
      })

      const result = await executeHttpNode(context)

      expect(result.success).toBe(false)
      expect(result.error).toBe('Network error')
    })
  })

  describe('变量引用', () => {
    it('应该解析URL中的变量引用', async () => {
      mockGetNodeOutput.mockReturnValue({ id: 123 })

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        statusText: 'OK',
        headers: new Headers(),
        text: async () => '{}',
      })

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/users/{{prevNode.id}}',
      })

      await executeHttpNode(context)

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/users/123',
        expect.any(Object),
      )
    })

    it('应该解析headers中的变量引用', async () => {
      mockGetNodeOutput.mockReturnValue('token123')

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        statusText: 'OK',
        headers: new Headers(),
        text: async () => '{}',
      })

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/test',
        headers: '{"Authorization": "Bearer {{authNode}}"}',
      })

      await executeHttpNode(context)

      const call = mockFetch.mock.calls[0]
      expect(call[1].headers.Authorization).toBe('Bearer token123')
    })
  })

  describe('bodyParams', () => {
    it('应该处理固定值的body参数', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        statusText: 'OK',
        headers: new Headers(),
        text: async () => '{}',
      })

      const context = createMockContext({
        method: 'POST',
        url: 'https://api.example.com/test',
        bodyParams: [
          { key: 'name', valueType: 'fixed', fixedValue: 'test' },
          { key: 'age', valueType: 'fixed', fixedValue: 25 },
        ],
      })

      await executeHttpNode(context)

      const call = mockFetch.mock.calls[0]
      expect(call[1].body).toBe(JSON.stringify({ name: 'test', age: 25 }))
    })

    it('应该处理来自上游节点的body参数', async () => {
      mockGetNodeOutput.mockImplementation((nodeId) => {
        if (nodeId === 'prevNode') {
          return { data: 'fromPrev' }
        }
        return undefined
      })

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        statusText: 'OK',
        headers: new Headers(),
        text: async () => '{}',
      })

      const context = createMockContext({
        method: 'POST',
        url: 'https://api.example.com/test',
        bodyParams: [
          {
            key: 'value',
            valueType: 'node',
            sourceNodeId: 'prevNode',
            sourceFieldPath: 'data',
          },
        ],
      })

      await executeHttpNode(context)

      const call = mockFetch.mock.calls[0]
      expect(call[1].body).toBe(JSON.stringify({ value: 'fromPrev' }))
    })
  })

  describe('headerParams', () => {
    it('应该处理header参数', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        statusText: 'OK',
        headers: new Headers(),
        text: async () => '{}',
      })

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/test',
        headerParams: [
          {
            key: 'X-Custom-Header',
            valueType: 'fixed',
            fixedValue: 'custom-value',
          },
        ],
      })

      await executeHttpNode(context)

      const call = mockFetch.mock.calls[0]
      expect(call[1].headers['X-Custom-Header']).toBe('custom-value')
    })
  })

  describe('响应处理', () => {
    it('应该解析JSON响应', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        statusText: 'OK',
        headers: new Headers({ 'content-type': 'application/json' }),
        text: async () => JSON.stringify({ key: 'value' }),
      })

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/test',
      })

      const result = await executeHttpNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.status).toBe(200)
    })

    it('应该处理非JSON响应', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        statusText: 'OK',
        headers: new Headers({ 'content-type': 'text/plain' }),
        text: async () => 'plain text response',
      })

      const context = createMockContext({
        method: 'GET',
        url: 'https://api.example.com/test',
      })

      const result = await executeHttpNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.data).toBe('plain text response')
    })
  })
})
