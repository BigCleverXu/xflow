import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest'
import {
  executeConditionNode,
  type NodeExecutionContext,
} from '@/nodes/executors'
import { ConditionOperator, type LogicRelation } from '@/types/model/node'

const mockLogStore = {
  info: vi.fn(),
  error: vi.fn(),
  warning: vi.fn(),
  debug: vi.fn(),
  execution: vi.fn(),
}

const mockExecutionStore = {
  getNodeOutput: vi.fn(),
  hasNodeOutput: vi.fn(),
  setNodeOutput: vi.fn(),
}

vi.mock('@/stores/log', () => ({
  useLogStore: () => mockLogStore,
}))

vi.mock('@/stores/execution', () => ({
  useExecutionStore: () => mockExecutionStore,
}))

vi.mock('@/stores/flow', () => ({
  useFlowStore: () => ({
    getNodeById: vi.fn(),
    getNodes: vi.fn().mockReturnValue([]),
  }),
}))

describe('Condition Node Executor', () => {
  beforeAll(() => {
    mockLogStore.info.mockClear()
    mockLogStore.error.mockClear()
    mockLogStore.warning.mockClear()
    mockLogStore.debug.mockClear()
    mockLogStore.execution.mockClear()
  })

  beforeEach(() => {
    mockLogStore.info.mockClear()
    mockLogStore.error.mockClear()
    mockLogStore.warning.mockClear()
    mockLogStore.debug.mockClear()
    mockLogStore.execution.mockClear()
    mockExecutionStore.getNodeOutput.mockClear()
    mockExecutionStore.hasNodeOutput.mockClear()
    mockExecutionStore.setNodeOutput.mockClear()
  })

  describe('Basic Condition Evaluation', () => {
    it('should return true when condition msg.payload > 1 is satisfied (value = 2)', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-1',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          condition: 'msg.payload > 1',
        },
        inputData: 2,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData).toBeDefined()
      expect(result.outputData.result).toBe(true)
      expect(result.outputData.condition).toBe('msg.payload > 1')
      expect(result.outputData.payload).toBe(2)
    })

    it('should return false when condition msg.payload > 1 is not satisfied (value = 0)', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-2',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          condition: 'msg.payload > 1',
        },
        inputData: 0,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData).toBeDefined()
      expect(result.outputData.result).toBe(false)
      expect(result.outputData.condition).toBe('msg.payload > 1')
      expect(result.outputData.payload).toBe(0)
    })

    it('should return false when condition msg.payload > 1 is not satisfied (value = 1)', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-3',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          condition: 'msg.payload > 1',
        },
        inputData: 1,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData).toBeDefined()
      expect(result.outputData.result).toBe(false)
      expect(result.outputData.condition).toBe('msg.payload > 1')
      expect(result.outputData.payload).toBe(1)
    })
  })

  describe('Edge Cases', () => {
    it('should handle negative numbers correctly', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-4',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          condition: 'msg.payload > 1',
        },
        inputData: -5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(false)
    })

    it('should handle decimal numbers correctly', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-5',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          condition: 'msg.payload > 1',
        },
        inputData: 1.5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should handle string input that can be compared', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-6',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          condition: 'msg.payload === "hello"',
        },
        inputData: 'hello',
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should handle object input with property access', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-7',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          condition: 'msg.payload.value > 10',
        },
        inputData: { value: 15 },
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should handle null input gracefully', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-8',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          condition: 'msg.payload !== null',
        },
        inputData: null,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(false)
    })

    it('should handle undefined input gracefully', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-9',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          condition: 'msg.payload !== undefined',
        },
        inputData: undefined,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(false)
    })
  })

  describe('Complex Conditions', () => {
    it('should handle greater than or equal condition', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-10',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          condition: 'msg.payload >= 1',
        },
        inputData: 1,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should handle less than condition', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-11',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          condition: 'msg.payload < 1',
        },
        inputData: 0,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should handle less than or equal condition', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-12',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          condition: 'msg.payload <= 1',
        },
        inputData: 1,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should handle equality condition', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-13',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          condition: 'msg.payload === 1',
        },
        inputData: 1,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should handle inequality condition', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-14',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          condition: 'msg.payload !== 1',
        },
        inputData: 2,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should handle logical AND condition', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-15',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          condition: 'msg.payload > 1 && msg.payload < 10',
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should handle logical OR condition', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-16',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          condition: 'msg.payload < 1 || msg.payload > 10',
        },
        inputData: 15,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })
  })

  describe('Error Handling', () => {
    it('should return error for invalid condition syntax', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-17',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          condition: 'msg.payload > > 1',
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(false)
      expect(result.error).toBeDefined()
    })

    it('should handle missing condition property with default', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-18',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {},
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })
  })

  describe('Boundary Value Testing', () => {
    it('should return false for value exactly at boundary (value = 1, condition > 1)', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-19',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          condition: 'msg.payload > 1',
        },
        inputData: 1,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(false)
    })

    it('should return true for value just above boundary (value = 1.001, condition > 1)', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-20',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          condition: 'msg.payload > 1',
        },
        inputData: 1.001,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should return false for value just below boundary (value = 0.999, condition > 1)', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-21',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          condition: 'msg.payload > 1',
        },
        inputData: 0.999,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(false)
    })

    it('should handle very large numbers', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-22',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          condition: 'msg.payload > 1',
        },
        inputData: Number.MAX_SAFE_INTEGER,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should handle very small negative numbers', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-23',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          condition: 'msg.payload > 1',
        },
        inputData: Number.MIN_SAFE_INTEGER,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(false)
    })

    it('should handle zero correctly', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-24',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          condition: 'msg.payload > 1',
        },
        inputData: 0,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(false)
    })
  })

  describe('Condition Rules Evaluation', () => {
    it('should evaluate conditionRules with fixed value (greater than)', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-rules-1',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 1,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should evaluate conditionRules with fixed value (less than)', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-rules-2',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.LT,
              targetType: 'fixed',
              fixedValue: 10,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should evaluate conditionRules with fixed value (equal)', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-rules-3',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.EQ,
              targetType: 'fixed',
              fixedValue: 5,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should evaluate conditionRules with fixed value (not equal)', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-rules-4',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.NE,
              targetType: 'fixed',
              fixedValue: 5,
            },
          ],
        },
        inputData: 3,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should evaluate conditionRules with fixed value (greater than or equal)', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-rules-5',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GTE,
              targetType: 'fixed',
              fixedValue: 5,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should evaluate conditionRules with fixed value (less than or equal)', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-rules-6',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.LTE,
              targetType: 'fixed',
              fixedValue: 5,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should return false when conditionRules not satisfied', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-rules-7',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 10,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(false)
    })

    it('should evaluate multiple conditionRules with AND logic', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-rules-8',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 1,
            },
            {
              id: 'rule-2',
              operator: ConditionOperator.LT,
              targetType: 'fixed',
              fixedValue: 10,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should return false when any conditionRule fails', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-rules-9',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 1,
            },
            {
              id: 'rule-2',
              operator: ConditionOperator.LT,
              targetType: 'fixed',
              fixedValue: 3,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(false)
    })

    it('should evaluate conditionRules with sourceNodeId', async () => {
      mockExecutionStore.getNodeOutput.mockReturnValue({ value: 15 })

      const context: NodeExecutionContext = {
        nodeId: 'test-condition-rules-10',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              sourceNodeId: 'upstream-node-1',
              sourceFieldPath: 'value',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 10,
            },
          ],
        },
        inputData: {},
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
      expect(mockExecutionStore.getNodeOutput).toHaveBeenCalledWith(
        'upstream-node-1',
      )
    })

    it('should evaluate conditionRules with targetNodeId', async () => {
      mockExecutionStore.getNodeOutput.mockImplementation((nodeId: string) => {
        if (nodeId === 'source-node') return { value: 20 }
        if (nodeId === 'target-node') return { value: 10 }
        return undefined
      })

      const context: NodeExecutionContext = {
        nodeId: 'test-condition-rules-11',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              sourceNodeId: 'source-node',
              sourceFieldPath: 'value',
              operator: ConditionOperator.GT,
              targetType: 'node',
              targetNodeId: 'target-node',
              targetFieldPath: 'value',
            },
          ],
        },
        inputData: {},
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should handle missing source node output gracefully', async () => {
      mockExecutionStore.getNodeOutput.mockReturnValue(undefined)

      const context: NodeExecutionContext = {
        nodeId: 'test-condition-rules-12',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              sourceNodeId: 'non-existent-node',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 10,
            },
          ],
        },
        inputData: {},
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(false)
    })

    it('should handle string fixedValue that can be converted to number', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-rules-13',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: '10',
            },
          ],
        },
        inputData: 15,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should prefer conditionRules over condition string when both exist', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-condition-rules-14',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          condition: 'msg.payload > 100',
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 1,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
      expect(result.outputData.condition).toBe('1 条规则')
    })
  })

  describe('Logic Relation Tests - AND Logic', () => {
    it('should return true when all rules are true with AND logic (rule1 AND rule2 AND rule3)', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-and-logic-1',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 1,
            },
            {
              id: 'rule-2',
              operator: ConditionOperator.LT,
              targetType: 'fixed',
              fixedValue: 10,
              logicRelation: 'AND' as LogicRelation,
            },
            {
              id: 'rule-3',
              operator: ConditionOperator.NE,
              targetType: 'fixed',
              fixedValue: 5,
              logicRelation: 'AND' as LogicRelation,
            },
          ],
        },
        inputData: 3,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should return false when any rule is false with AND logic (rule1 AND rule2 AND rule3)', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-and-logic-2',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 1,
            },
            {
              id: 'rule-2',
              operator: ConditionOperator.LT,
              targetType: 'fixed',
              fixedValue: 10,
              logicRelation: 'AND' as LogicRelation,
            },
            {
              id: 'rule-3',
              operator: ConditionOperator.EQ,
              targetType: 'fixed',
              fixedValue: 5,
              logicRelation: 'AND' as LogicRelation,
            },
          ],
        },
        inputData: 3,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(false)
    })

    it('should return false when first rule is false with AND logic', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-and-logic-3',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 100,
            },
            {
              id: 'rule-2',
              operator: ConditionOperator.LT,
              targetType: 'fixed',
              fixedValue: 10,
              logicRelation: 'AND' as LogicRelation,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(false)
    })

    it('should return false when middle rule is false with AND logic', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-and-logic-4',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 1,
            },
            {
              id: 'rule-2',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 100,
              logicRelation: 'AND' as LogicRelation,
            },
            {
              id: 'rule-3',
              operator: ConditionOperator.LT,
              targetType: 'fixed',
              fixedValue: 10,
              logicRelation: 'AND' as LogicRelation,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(false)
    })
  })

  describe('Logic Relation Tests - OR Logic', () => {
    it('should return false when all rules are false with OR logic (rule1 OR rule2 OR rule3)', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-or-logic-1',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 100,
            },
            {
              id: 'rule-2',
              operator: ConditionOperator.LT,
              targetType: 'fixed',
              fixedValue: 0,
              logicRelation: 'OR' as LogicRelation,
            },
            {
              id: 'rule-3',
              operator: ConditionOperator.EQ,
              targetType: 'fixed',
              fixedValue: 999,
              logicRelation: 'OR' as LogicRelation,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(false)
    })

    it('should return true when any rule is true with OR logic (rule1 OR rule2 OR rule3)', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-or-logic-2',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 100,
            },
            {
              id: 'rule-2',
              operator: ConditionOperator.LT,
              targetType: 'fixed',
              fixedValue: 10,
              logicRelation: 'OR' as LogicRelation,
            },
            {
              id: 'rule-3',
              operator: ConditionOperator.EQ,
              targetType: 'fixed',
              fixedValue: 999,
              logicRelation: 'OR' as LogicRelation,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should return true when first rule is true with OR logic', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-or-logic-3',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 1,
            },
            {
              id: 'rule-2',
              operator: ConditionOperator.LT,
              targetType: 'fixed',
              fixedValue: 0,
              logicRelation: 'OR' as LogicRelation,
            },
            {
              id: 'rule-3',
              operator: ConditionOperator.EQ,
              targetType: 'fixed',
              fixedValue: 999,
              logicRelation: 'OR' as LogicRelation,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should return true when last rule is true with OR logic', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-or-logic-4',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 100,
            },
            {
              id: 'rule-2',
              operator: ConditionOperator.LT,
              targetType: 'fixed',
              fixedValue: 0,
              logicRelation: 'OR' as LogicRelation,
            },
            {
              id: 'rule-3',
              operator: ConditionOperator.EQ,
              targetType: 'fixed',
              fixedValue: 5,
              logicRelation: 'OR' as LogicRelation,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })
  })

  describe('Logic Relation Tests - Mixed AND/OR Logic', () => {
    it('should evaluate rule1 AND rule2 OR rule3 with left-associative logic (true AND true OR false)', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-mixed-logic-1',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 1,
            },
            {
              id: 'rule-2',
              operator: ConditionOperator.LT,
              targetType: 'fixed',
              fixedValue: 10,
              logicRelation: 'AND' as LogicRelation,
            },
            {
              id: 'rule-3',
              operator: ConditionOperator.EQ,
              targetType: 'fixed',
              fixedValue: 999,
              logicRelation: 'OR' as LogicRelation,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should evaluate rule1 AND rule2 OR rule3 with left-associative logic (true AND false OR true)', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-mixed-logic-2',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 1,
            },
            {
              id: 'rule-2',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 100,
              logicRelation: 'AND' as LogicRelation,
            },
            {
              id: 'rule-3',
              operator: ConditionOperator.LT,
              targetType: 'fixed',
              fixedValue: 10,
              logicRelation: 'OR' as LogicRelation,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should evaluate rule1 AND rule2 OR rule3 with left-associative logic (false AND true OR false)', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-mixed-logic-3',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 100,
            },
            {
              id: 'rule-2',
              operator: ConditionOperator.LT,
              targetType: 'fixed',
              fixedValue: 10,
              logicRelation: 'AND' as LogicRelation,
            },
            {
              id: 'rule-3',
              operator: ConditionOperator.EQ,
              targetType: 'fixed',
              fixedValue: 999,
              logicRelation: 'OR' as LogicRelation,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(false)
    })

    it('should evaluate rule1 OR rule2 AND rule3 OR rule4 with left-associative logic', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-mixed-logic-4',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 100,
            },
            {
              id: 'rule-2',
              operator: ConditionOperator.LT,
              targetType: 'fixed',
              fixedValue: 10,
              logicRelation: 'OR' as LogicRelation,
            },
            {
              id: 'rule-3',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 1,
              logicRelation: 'AND' as LogicRelation,
            },
            {
              id: 'rule-4',
              operator: ConditionOperator.EQ,
              targetType: 'fixed',
              fixedValue: 999,
              logicRelation: 'OR' as LogicRelation,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should evaluate complex mixed logic: false OR true AND true OR false', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-mixed-logic-5',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 100,
            },
            {
              id: 'rule-2',
              operator: ConditionOperator.LT,
              targetType: 'fixed',
              fixedValue: 10,
              logicRelation: 'OR' as LogicRelation,
            },
            {
              id: 'rule-3',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 1,
              logicRelation: 'AND' as LogicRelation,
            },
            {
              id: 'rule-4',
              operator: ConditionOperator.EQ,
              targetType: 'fixed',
              fixedValue: 999,
              logicRelation: 'OR' as LogicRelation,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should evaluate complex mixed logic: true AND false AND true OR true', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-mixed-logic-6',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 1,
            },
            {
              id: 'rule-2',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 100,
              logicRelation: 'AND' as LogicRelation,
            },
            {
              id: 'rule-3',
              operator: ConditionOperator.LT,
              targetType: 'fixed',
              fixedValue: 10,
              logicRelation: 'AND' as LogicRelation,
            },
            {
              id: 'rule-4',
              operator: ConditionOperator.EQ,
              targetType: 'fixed',
              fixedValue: 5,
              logicRelation: 'OR' as LogicRelation,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })
  })

  describe('Edge Cases and Exception Handling', () => {
    it('should handle empty conditionRules array', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-edge-1',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should handle single rule without logicRelation', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-edge-2',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 1,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should handle single rule that evaluates to false', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-edge-3',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 100,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(false)
    })

    it('should default to AND logic when logicRelation is missing', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-edge-4',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 1,
            },
            {
              id: 'rule-2',
              operator: ConditionOperator.LT,
              targetType: 'fixed',
              fixedValue: 10,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should default to AND logic when logicRelation is undefined', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-edge-5',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 1,
            },
            {
              id: 'rule-2',
              operator: ConditionOperator.LT,
              targetType: 'fixed',
              fixedValue: 10,
              logicRelation: undefined,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should handle missing logicRelation in middle rule (default to AND)', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-edge-6',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 1,
            },
            {
              id: 'rule-2',
              operator: ConditionOperator.LT,
              targetType: 'fixed',
              fixedValue: 10,
            },
            {
              id: 'rule-3',
              operator: ConditionOperator.NE,
              targetType: 'fixed',
              fixedValue: 7,
              logicRelation: 'AND' as LogicRelation,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should handle two rules with OR logic', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-edge-7',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 100,
            },
            {
              id: 'rule-2',
              operator: ConditionOperator.LT,
              targetType: 'fixed',
              fixedValue: 10,
              logicRelation: 'OR' as LogicRelation,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })

    it('should handle two rules with AND logic', async () => {
      const context: NodeExecutionContext = {
        nodeId: 'test-edge-8',
        nodeType: 'condition-node',
        nodeText: '条件判断',
        properties: {
          conditionRules: [
            {
              id: 'rule-1',
              operator: ConditionOperator.GT,
              targetType: 'fixed',
              fixedValue: 1,
            },
            {
              id: 'rule-2',
              operator: ConditionOperator.LT,
              targetType: 'fixed',
              fixedValue: 10,
              logicRelation: 'AND' as LogicRelation,
            },
          ],
        },
        inputData: 5,
      }

      const result = await executeConditionNode(context)

      expect(result.success).toBe(true)
      expect(result.outputData.result).toBe(true)
    })
  })

  describe('CONTAINS and NOT_CONTAINS Operators', () => {
    describe('String CONTAINS', () => {
      it('should return true when string contains substring', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-contains-string-1',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.CONTAINS,
                targetType: 'fixed',
                fixedValue: 'world',
              },
            ],
          },
          inputData: 'hello world',
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(true)
      })

      it('should return false when string does not contain substring', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-contains-string-2',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.CONTAINS,
                targetType: 'fixed',
                fixedValue: 'foo',
              },
            ],
          },
          inputData: 'hello world',
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(false)
      })

      it('should handle case-sensitive string contains', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-contains-string-3',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.CONTAINS,
                targetType: 'fixed',
                fixedValue: 'World',
              },
            ],
          },
          inputData: 'hello world',
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(false)
      })

      it('should handle empty string target', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-contains-string-4',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.CONTAINS,
                targetType: 'fixed',
                fixedValue: '',
              },
            ],
          },
          inputData: 'hello world',
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(true)
      })
    })

    describe('String NOT_CONTAINS', () => {
      it('should return true when string does not contain substring', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-not-contains-string-1',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.NOT_CONTAINS,
                targetType: 'fixed',
                fixedValue: 'foo',
              },
            ],
          },
          inputData: 'hello world',
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(true)
      })

      it('should return false when string contains substring', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-not-contains-string-2',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.NOT_CONTAINS,
                targetType: 'fixed',
                fixedValue: 'world',
              },
            ],
          },
          inputData: 'hello world',
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(false)
      })
    })

    describe('Array CONTAINS', () => {
      it('should return true when array contains element', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-contains-array-1',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.CONTAINS,
                targetType: 'fixed',
                fixedValue: 2,
              },
            ],
          },
          inputData: [1, 2, 3],
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(true)
      })

      it('should return false when array does not contain element', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-contains-array-2',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.CONTAINS,
                targetType: 'fixed',
                fixedValue: 5,
              },
            ],
          },
          inputData: [1, 2, 3],
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(false)
      })

      it('should handle string array contains', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-contains-array-3',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.CONTAINS,
                targetType: 'fixed',
                fixedValue: 'apple',
              },
            ],
          },
          inputData: ['apple', 'banana', 'orange'],
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(true)
      })

      it('should handle empty array', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-contains-array-4',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.CONTAINS,
                targetType: 'fixed',
                fixedValue: 1,
              },
            ],
          },
          inputData: [],
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(false)
      })
    })

    describe('Array NOT_CONTAINS', () => {
      it('should return true when array does not contain element', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-not-contains-array-1',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.NOT_CONTAINS,
                targetType: 'fixed',
                fixedValue: 5,
              },
            ],
          },
          inputData: [1, 2, 3],
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(true)
      })

      it('should return false when array contains element', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-not-contains-array-2',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.NOT_CONTAINS,
                targetType: 'fixed',
                fixedValue: 2,
              },
            ],
          },
          inputData: [1, 2, 3],
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(false)
      })
    })

    describe('Edge Cases', () => {
      it('should return false for CONTAINS when source is not string or array', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-contains-edge-1',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.CONTAINS,
                targetType: 'fixed',
                fixedValue: 1,
              },
            ],
          },
          inputData: 123,
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(false)
      })

      it('should return true for NOT_CONTAINS when source is not string or array', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-not-contains-edge-1',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.NOT_CONTAINS,
                targetType: 'fixed',
                fixedValue: 1,
              },
            ],
          },
          inputData: 123,
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(true)
      })

      it('should combine CONTAINS with other operators using AND logic', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-contains-combined-1',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.CONTAINS,
                targetType: 'fixed',
                fixedValue: 'hello',
              },
              {
                id: 'rule-2',
                operator: ConditionOperator.CONTAINS,
                targetType: 'fixed',
                fixedValue: 'world',
                logicRelation: 'AND' as LogicRelation,
              },
            ],
          },
          inputData: 'hello world',
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(true)
      })

      it('should combine CONTAINS with other operators using OR logic', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-contains-combined-2',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.CONTAINS,
                targetType: 'fixed',
                fixedValue: 'foo',
              },
              {
                id: 'rule-2',
                operator: ConditionOperator.CONTAINS,
                targetType: 'fixed',
                fixedValue: 'world',
                logicRelation: 'OR' as LogicRelation,
              },
            ],
          },
          inputData: 'hello world',
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(true)
      })
    })
  })

  describe('IS_EMPTY and IS_NOT_EMPTY Operators', () => {
    describe('IS_EMPTY', () => {
      it('should return true for null value', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-is-empty-null',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.IS_EMPTY,
                targetType: 'fixed',
              },
            ],
          },
          inputData: null,
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(true)
      })

      it('should return true for undefined value', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-is-empty-undefined',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.IS_EMPTY,
                targetType: 'fixed',
              },
            ],
          },
          inputData: undefined,
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(true)
      })

      it('should return true for empty string', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-is-empty-string',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.IS_EMPTY,
                targetType: 'fixed',
              },
            ],
          },
          inputData: '',
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(true)
      })

      it('should return true for empty array', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-is-empty-array',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.IS_EMPTY,
                targetType: 'fixed',
              },
            ],
          },
          inputData: [],
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(true)
      })

      it('should return false for non-empty string', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-is-empty-string-false',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.IS_EMPTY,
                targetType: 'fixed',
              },
            ],
          },
          inputData: 'hello',
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(false)
      })

      it('should return false for non-empty array', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-is-empty-array-false',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.IS_EMPTY,
                targetType: 'fixed',
              },
            ],
          },
          inputData: [1, 2, 3],
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(false)
      })

      it('should return false for number', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-is-empty-number',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.IS_EMPTY,
                targetType: 'fixed',
              },
            ],
          },
          inputData: 0,
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(false)
      })
    })

    describe('IS_NOT_EMPTY', () => {
      it('should return false for null value', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-is-not-empty-null',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.IS_NOT_EMPTY,
                targetType: 'fixed',
              },
            ],
          },
          inputData: null,
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(false)
      })

      it('should return false for undefined value', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-is-not-empty-undefined',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.IS_NOT_EMPTY,
                targetType: 'fixed',
              },
            ],
          },
          inputData: undefined,
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(false)
      })

      it('should return false for empty string', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-is-not-empty-string',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.IS_NOT_EMPTY,
                targetType: 'fixed',
              },
            ],
          },
          inputData: '',
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(false)
      })

      it('should return false for empty array', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-is-not-empty-array',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.IS_NOT_EMPTY,
                targetType: 'fixed',
              },
            ],
          },
          inputData: [],
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(false)
      })

      it('should return true for non-empty string', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-is-not-empty-string-true',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.IS_NOT_EMPTY,
                targetType: 'fixed',
              },
            ],
          },
          inputData: 'hello',
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(true)
      })

      it('should return true for non-empty array', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-is-not-empty-array-true',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.IS_NOT_EMPTY,
                targetType: 'fixed',
              },
            ],
          },
          inputData: [1, 2, 3],
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(true)
      })

      it('should return true for number', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-is-not-empty-number',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.IS_NOT_EMPTY,
                targetType: 'fixed',
              },
            ],
          },
          inputData: 0,
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(true)
      })

      it('should return true for object', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-is-not-empty-object',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.IS_NOT_EMPTY,
                targetType: 'fixed',
              },
            ],
          },
          inputData: { key: 'value' },
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(true)
      })
    })

    describe('IS_EMPTY and IS_NOT_EMPTY with Logic Relations', () => {
      it('should combine IS_EMPTY with other operators using AND logic', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-is-empty-combined-and',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.IS_NOT_EMPTY,
                targetType: 'fixed',
              },
              {
                id: 'rule-2',
                operator: ConditionOperator.GT,
                targetType: 'fixed',
                fixedValue: 0,
                logicRelation: 'AND' as LogicRelation,
              },
            ],
          },
          inputData: 5,
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(true)
      })

      it('should combine IS_EMPTY with other operators using OR logic', async () => {
        const context: NodeExecutionContext = {
          nodeId: 'test-is-empty-combined-or',
          nodeType: 'condition-node',
          nodeText: '条件判断',
          properties: {
            conditionRules: [
              {
                id: 'rule-1',
                operator: ConditionOperator.IS_EMPTY,
                targetType: 'fixed',
              },
              {
                id: 'rule-2',
                operator: ConditionOperator.EQ,
                targetType: 'fixed',
                fixedValue: 'hello',
                logicRelation: 'OR' as LogicRelation,
              },
            ],
          },
          inputData: 'hello',
        }

        const result = await executeConditionNode(context)

        expect(result.success).toBe(true)
        expect(result.outputData.result).toBe(true)
      })
    })
  })
})
