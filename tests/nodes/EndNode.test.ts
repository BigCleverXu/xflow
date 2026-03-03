import { describe, it, expect, vi, beforeEach } from 'vitest'
import { executeEndNode, type NodeExecutionContext } from '@/nodes/executors'
import { DataType, type InputVariable } from '@/types/model/node'

const mockLogStore = {
  info: vi.fn(),
  error: vi.fn(),
  warning: vi.fn(),
  debug: vi.fn(),
  execution: vi.fn()
}

const mockExecutionStore = {
  getNodeOutput: vi.fn((nodeId: string) => {
    if (nodeId === 'http-node-1') {
      return {
        status: 200,
        data: { name: 'John', age: 30 },
        headers: { 'content-type': 'application/json' }
      }
    }
    if (nodeId === 'http-node-2') {
      return { value: 42, message: 'success' }
    }
    return undefined
  }),
  hasNodeOutput: vi.fn(),
  setNodeOutput: vi.fn()
}

const mockFlowStore = {
  getNodeById: vi.fn((nodeId: string) => {
    if (nodeId === 'http-node-1') {
      return { id: 'http-node-1', text: 'HTTP请求1' }
    }
    if (nodeId === 'http-node-2') {
      return { id: 'http-node-2', text: 'HTTP请求2' }
    }
    return undefined
  })
}

vi.mock('@/stores/log', () => ({
  useLogStore: () => mockLogStore
}))

vi.mock('@/stores/execution', () => ({
  useExecutionStore: () => mockExecutionStore
}))

vi.mock('@/stores/flow', () => ({
  useFlowStore: () => mockFlowStore
}))

describe('EndNode Executor - inputData Recording', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  const createMockContext = (properties: any): NodeExecutionContext => ({
    nodeId: 'end-node-1',
    nodeType: 'end-node',
    nodeText: '结束节点',
    properties,
    inputData: { defaultInput: 'value' },
    traceId: 'trace-123'
  })

  describe('固定值变量记录', () => {
    it('应该记录固定值变量到 inputData', async () => {
      const outputVariables: InputVariable[] = [
        {
          id: 'var-1',
          name: '固定值变量',
          type: DataType.STRING,
          isFixedValue: true,
          fixedValue: 'test-value'
        }
      ]

      const context = createMockContext({ outputVariables })
      const result = await executeEndNode(context)

      expect(result.success).toBe(true)
      expect(mockLogStore.execution).toHaveBeenCalled()

      const logCall = mockLogStore.execution.mock.calls.find(
        call => call[0] === 'INFO' && call[1].includes('结束节点')
      )
      expect(logCall).toBeDefined()

      const details = logCall![2]
      expect(Array.isArray(details.inputData)).toBe(true)
      expect(details.inputData).toHaveLength(1)
      expect(details.inputData[0]).toEqual({
        '固定值变量': { 固定值: 'test-value' }
      })
    })

    it('应该记录多个固定值变量到 inputData', async () => {
      const outputVariables: InputVariable[] = [
        {
          id: 'var-1',
          name: '变量1',
          type: DataType.STRING,
          isFixedValue: true,
          fixedValue: 'value1'
        },
        {
          id: 'var-2',
          name: '变量2',
          type: DataType.NUMBER,
          isFixedValue: true,
          fixedValue: '123'
        }
      ]

      const context = createMockContext({ outputVariables })
      const result = await executeEndNode(context)

      expect(result.success).toBe(true)
      const logCall = mockLogStore.execution.mock.calls.find(
        call => call[0] === 'INFO' && call[1].includes('结束节点')
      )
      const details = logCall![2]

      expect(Array.isArray(details.inputData)).toBe(true)
      expect(details.inputData).toHaveLength(2)
      expect(details.inputData[0]).toEqual({ '变量1': { 固定值: 'value1' } })
      expect(details.inputData[1]).toEqual({ '变量2': { 固定值: '123' } })
    })
  })

  describe('引用上游节点变量记录', () => {
    it('应该记录引用上游节点完整输出的变量到 inputData', async () => {
      const outputVariables: InputVariable[] = [
        {
          id: 'var-1',
          name: '完整输出变量',
          type: DataType.OBJECT,
          isFixedValue: false,
          sourceNodeId: 'http-node-1'
        }
      ]

      const context = createMockContext({ outputVariables })
      const result = await executeEndNode(context)

      expect(result.success).toBe(true)
      const logCall = mockLogStore.execution.mock.calls.find(
        call => call[0] === 'INFO' && call[1].includes('结束节点')
      )
      const details = logCall![2]

      expect(Array.isArray(details.inputData)).toBe(true)
      expect(details.inputData).toHaveLength(1)
      expect(details.inputData[0]['完整输出变量']).toBeDefined()
      
      const innerKey = Object.keys(details.inputData[0]['完整输出变量'])[0]
      expect(innerKey).toContain('HTTP请求1(http-node-1)')
      expect(innerKey).toContain('全部输出')
    })

    it('应该记录引用上游节点特定属性的变量到 inputData', async () => {
      const outputVariables: InputVariable[] = [
        {
          id: 'var-1',
          name: '属性变量',
          type: DataType.STRING,
          isFixedValue: false,
          sourceNodeId: 'http-node-1',
          sourceFieldPath: 'data.name'
        }
      ]

      const context = createMockContext({ outputVariables })
      const result = await executeEndNode(context)

      expect(result.success).toBe(true)
      const logCall = mockLogStore.execution.mock.calls.find(
        call => call[0] === 'INFO' && call[1].includes('结束节点')
      )
      const details = logCall![2]

      expect(Array.isArray(details.inputData)).toBe(true)
      expect(details.inputData).toHaveLength(1)
      
      const innerKey = Object.keys(details.inputData[0]['属性变量'])[0]
      expect(innerKey).toContain('HTTP请求1(http-node-1)')
      expect(innerKey).toContain('data.name')
      expect(details.inputData[0]['属性变量'][innerKey]).toBe('John')
    })
  })

  describe('混合变量类型记录', () => {
    it('应该正确记录混合类型的变量到 inputData', async () => {
      const outputVariables: InputVariable[] = [
        {
          id: 'var-1',
          name: '固定值',
          type: DataType.STRING,
          isFixedValue: true,
          fixedValue: 'fixed'
        },
        {
          id: 'var-2',
          name: '上游节点输出',
          type: DataType.OBJECT,
          isFixedValue: false,
          sourceNodeId: 'http-node-1'
        },
        {
          id: 'var-3',
          name: '上游节点属性',
          type: DataType.NUMBER,
          isFixedValue: false,
          sourceNodeId: 'http-node-2',
          sourceFieldPath: 'value'
        }
      ]

      const context = createMockContext({ outputVariables })
      const result = await executeEndNode(context)

      expect(result.success).toBe(true)
      const logCall = mockLogStore.execution.mock.calls.find(
        call => call[0] === 'INFO' && call[1].includes('结束节点')
      )
      const details = logCall![2]

      expect(Array.isArray(details.inputData)).toBe(true)
      expect(details.inputData).toHaveLength(3)
      
      expect(details.inputData[0]).toEqual({ '固定值': { 固定值: 'fixed' } })
      
      const secondKey = Object.keys(details.inputData[1]['上游节点输出'])[0]
      expect(secondKey).toContain('HTTP请求1(http-node-1)')
      
      const thirdKey = Object.keys(details.inputData[2]['上游节点属性'])[0]
      expect(thirdKey).toContain('HTTP请求2(http-node-2)')
      expect(thirdKey).toContain('value')
      expect(details.inputData[2]['上游节点属性'][thirdKey]).toBe(42)
    })
  })

  describe('无输出变量的情况', () => {
    it('当没有输出变量时，应该使用 context.inputData', async () => {
      const context = createMockContext({ outputVariables: [] })
      const result = await executeEndNode(context)

      expect(result.success).toBe(true)
      const logCall = mockLogStore.execution.mock.calls.find(
        call => call[0] === 'INFO' && call[1].includes('结束节点')
      )
      const details = logCall![2]

      expect(details.inputData).toEqual({ defaultInput: 'value' })
    })

    it('当 outputVariables 未定义时，应该使用 context.inputData', async () => {
      const context = createMockContext({})
      const result = await executeEndNode(context)

      expect(result.success).toBe(true)
      const logCall = mockLogStore.execution.mock.calls.find(
        call => call[0] === 'INFO' && call[1].includes('结束节点')
      )
      const details = logCall![2]

      expect(details.inputData).toEqual({ defaultInput: 'value' })
    })
  })

  describe('输出数据验证', () => {
    it('应该正确构建输出数据', async () => {
      const outputVariables: InputVariable[] = [
        {
          id: 'var-1',
          name: 'output1',
          type: DataType.STRING,
          isFixedValue: true,
          fixedValue: 'test'
        },
        {
          id: 'var-2',
          name: 'output2',
          type: DataType.NUMBER,
          isFixedValue: false,
          sourceNodeId: 'http-node-2',
          sourceFieldPath: 'value'
        }
      ]

      const context = createMockContext({ outputVariables })
      const result = await executeEndNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData).toEqual({
        output1: 'test',
        output2: 42
      })
    })
  })
})
