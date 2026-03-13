import { describe, it, expect, vi, beforeEach } from 'vitest'
import { executeEndNode, type NodeExecutionContext } from '@/nodes/executors'
import { DataType, type InputVariable } from '@/types/model/node'

const mockExecutionStore = {
  getNodeOutput: vi.fn((nodeId: string) => {
    if (nodeId === 'http-node-1') {
      return {
        status: 200,
        data: { name: 'John', age: 30 },
        headers: { 'content-type': 'application/json' },
      }
    }
    if (nodeId === 'http-node-2') {
      return { value: 42, message: 'success' }
    }
    return undefined
  }),
  hasNodeOutput: vi.fn(),
  setNodeOutput: vi.fn(),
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
  }),
}

vi.mock('@/stores/execution', () => ({
  useExecutionStore: () => mockExecutionStore,
}))

vi.mock('@/stores/flow', () => ({
  useFlowStore: () => mockFlowStore,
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
    traceId: 'trace-123',
  })

  describe('固定值变量记录', () => {
    it('应该记录固定值变量到 inputData', async () => {
      const outputVariables: InputVariable[] = [
        {
          id: 'var-1',
          name: '固定值变量',
          type: DataType.STRING,
          isFixedValue: true,
          fixedValue: 'test-value',
        },
      ]

      const context = createMockContext({ outputVariables })
      const result = await executeEndNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData).toEqual({
        固定值变量: 'test-value',
      })
    })

    it('应该记录多个固定值变量到 inputData', async () => {
      const outputVariables: InputVariable[] = [
        {
          id: 'var-1',
          name: '变量1',
          type: DataType.STRING,
          isFixedValue: true,
          fixedValue: 'value1',
        },
        {
          id: 'var-2',
          name: '变量2',
          type: DataType.NUMBER,
          isFixedValue: true,
          fixedValue: '123',
        },
      ]

      const context = createMockContext({ outputVariables })
      const result = await executeEndNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData).toEqual({
        变量1: 'value1',
        变量2: 123,
      })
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
          sourceNodeId: 'http-node-1',
        },
      ]

      const context = createMockContext({ outputVariables })
      const result = await executeEndNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData['完整输出变量']).toBeDefined()
      expect(result.outputData['完整输出变量']).toEqual({
        status: 200,
        data: { name: 'John', age: 30 },
        headers: { 'content-type': 'application/json' },
      })
    })

    it('应该记录引用上游节点特定属性的变量到 inputData', async () => {
      const outputVariables: InputVariable[] = [
        {
          id: 'var-1',
          name: '属性变量',
          type: DataType.STRING,
          isFixedValue: false,
          sourceNodeId: 'http-node-1',
          sourceFieldPath: 'data.name',
        },
      ]

      const context = createMockContext({ outputVariables })
      const result = await executeEndNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData['属性变量']).toBe('John')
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
          fixedValue: 'fixed',
        },
        {
          id: 'var-2',
          name: '上游节点输出',
          type: DataType.OBJECT,
          isFixedValue: false,
          sourceNodeId: 'http-node-1',
        },
        {
          id: 'var-3',
          name: '上游节点属性',
          type: DataType.NUMBER,
          isFixedValue: false,
          sourceNodeId: 'http-node-2',
          sourceFieldPath: 'value',
        },
      ]

      const context = createMockContext({ outputVariables })
      const result = await executeEndNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData['固定值']).toBe('fixed')
      expect(result.outputData['上游节点输出']).toEqual({
        status: 200,
        data: { name: 'John', age: 30 },
        headers: { 'content-type': 'application/json' },
      })
      expect(result.outputData['上游节点属性']).toBe(42)
    })
  })

  describe('无输出变量的情况', () => {
    it('当没有输出变量时，应该使用 context.inputData', async () => {
      const context = createMockContext({ outputVariables: [] })
      const result = await executeEndNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData).toEqual({ defaultInput: 'value' })
    })

    it('当 outputVariables 未定义时，应该使用 context.inputData', async () => {
      const context = createMockContext({})
      const result = await executeEndNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData).toEqual({ defaultInput: 'value' })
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
          fixedValue: 'test',
        },
        {
          id: 'var-2',
          name: 'output2',
          type: DataType.NUMBER,
          isFixedValue: false,
          sourceNodeId: 'http-node-2',
          sourceFieldPath: 'value',
        },
      ]

      const context = createMockContext({ outputVariables })
      const result = await executeEndNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData).toEqual({
        output1: 'test',
        output2: 42,
      })
    })
  })
})
