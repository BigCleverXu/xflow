import { describe, it, expect, vi } from 'vitest'
import { executeStartNode } from '@/nodes/executors/nodes/startNode'
import type { NodeExecutionContext } from '@/types/executor'
import { DataType } from '@/types/model/node'

vi.mock('@/nodes/executors/utils', () => ({
  getNodeText: vi.fn(() => '开始节点'),
}))

describe('executeStartNode', () => {
  const createMockContext = (
    properties: Record<string, any>,
  ): NodeExecutionContext => {
    return {
      nodeId: 'start-node-1',
      nodeType: 'start-node',
      properties,
      inputData: {},
      executionId: 'exec-1',
      traceId: 'trace-1',
      workflowId: 'workflow-1',
      versionNumber: 1,
    } as any
  }

  describe('inputVariables', () => {
    it('应该处理输入变量', async () => {
      const context = createMockContext({
        inputVariables: [
          {
            id: 'var-1',
            name: 'username',
            type: DataType.STRING,
            value: 'test',
          },
          { id: 'var-2', name: 'age', type: DataType.NUMBER, value: '25' },
        ],
      })

      const result = await executeStartNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.username).toBe('test')
      expect(result.outputData.age).toBe(25)
    })

    it('应该验证必填变量', async () => {
      const context = createMockContext({
        inputVariables: [
          {
            id: 'var-1',
            name: 'username',
            type: DataType.STRING,
            value: '',
            required: true,
          },
        ],
      })

      const result = await executeStartNode(context)

      expect(result.success).toBe(false)
      expect(result.error).toContain('必填变量未填值')
    })

    it('应该处理对象类型的变量', async () => {
      const context = createMockContext({
        inputVariables: [
          {
            id: 'var-1',
            name: 'config',
            type: DataType.OBJECT,
            value: '{"key":"value"}',
          },
        ],
      })

      const result = await executeStartNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.config).toEqual({ key: 'value' })
    })

    it('应该处理数组类型的变量', async () => {
      const context = createMockContext({
        inputVariables: [
          {
            id: 'var-1',
            name: 'items',
            type: DataType.ARRAY,
            value: '[1,2,3]',
          },
        ],
      })

      const result = await executeStartNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.items).toEqual([1, 2, 3])
    })

    it('应该处理未定义的变量值', async () => {
      const context = createMockContext({
        inputVariables: [
          { id: 'var-1', name: 'optional', type: DataType.STRING },
        ],
      })

      const result = await executeStartNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.optional).toBeUndefined()
    })
  })

  describe('data属性', () => {
    it('应该处理data属性（无inputVariables时）', async () => {
      const context = createMockContext({
        data: '{"key":"value"}',
      })

      const result = await executeStartNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData).toEqual({ key: 'value' })
    })

    it('应该处理非JSON的data属性', async () => {
      const context = createMockContext({
        data: 'plain text',
      })

      const result = await executeStartNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData).toBe('plain text')
    })

    it('应该处理空的data属性', async () => {
      const context = createMockContext({
        data: '',
      })

      const result = await executeStartNode(context)

      expect(result.success).toBe(true)
    })
  })

  describe('优先级', () => {
    it('inputVariables应该优先于data属性', async () => {
      const context = createMockContext({
        inputVariables: [
          {
            id: 'var-1',
            name: 'fromVar',
            type: DataType.STRING,
            value: 'variable',
          },
        ],
        data: '{"fromVar":"data"}',
      })

      const result = await executeStartNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.fromVar).toBe('variable')
    })
  })
})
