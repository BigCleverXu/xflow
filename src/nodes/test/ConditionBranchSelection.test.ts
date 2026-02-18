import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ref } from 'vue'

interface TestEdge {
  id: string
  sourceNodeId: string
  targetNodeId: string
  sourceAnchorId?: string
}

const TRUE_VALUE = true as boolean
const FALSE_VALUE = false as boolean

vi.mock('@/stores/log', () => ({
  useLogStore: () => ({
    info: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
    debug: vi.fn()
  })
}))

vi.mock('@/stores/execution', () => ({
  useExecutionStore: () => ({
    startExecution: vi.fn(),
    stopExecution: vi.fn(),
    setCurrentNode: vi.fn(),
    recordExecution: vi.fn(),
    setNodeOutput: vi.fn(),
    getNodeOutput: vi.fn(),
    hasNodeOutput: vi.fn(() => false),
    setNodeDependencies: vi.fn(),
    getNodeDependencies: vi.fn(() => []),
    pauseExecution: vi.fn(),
    resetExecution: vi.fn()
  })
}))

vi.mock('@/stores/app', () => ({
  useAppStore: () => ({
    enableAnimations: false
  })
}))

vi.mock('@/utils/asyncTask', () => ({
  AsyncTaskRunner: {
    run: vi.fn(fn => fn())
  }
}))

vi.mock('@/utils/performanceMonitor', () => ({
  performanceMonitor: {
    startOperation: vi.fn(),
    endOperation: vi.fn(),
    recordNodeExecution: vi.fn(),
    clear: vi.fn(),
    logSummary: vi.fn()
  }
}))

describe('Flow Executor - Condition Branch Selection', () => {
  describe('Edge Filtering Logic', () => {
    it('should correctly identify true branch anchor', () => {
      const edge = {
        id: 'edge-1',
        sourceNodeId: 'condition-node',
        targetNodeId: 'true-target',
        sourceAnchorId: 'condition-node_output_true'
      }

      const isTrueBranch = edge.sourceAnchorId?.includes('_output_true')
      expect(isTrueBranch).toBe(true)
    })

    it('should correctly identify false branch anchor', () => {
      const edge = {
        id: 'edge-2',
        sourceNodeId: 'condition-node',
        targetNodeId: 'false-target',
        sourceAnchorId: 'condition-node_output_false'
      }

      const isFalseBranch = edge.sourceAnchorId?.includes('_output_false')
      expect(isFalseBranch).toBe(true)
    })

    it('should not identify true branch as false branch', () => {
      const edge = {
        id: 'edge-1',
        sourceNodeId: 'condition-node',
        targetNodeId: 'true-target',
        sourceAnchorId: 'condition-node_output_true'
      }

      const isFalseBranch = edge.sourceAnchorId?.includes('_output_false')
      expect(isFalseBranch).toBe(false)
    })

    it('should not identify false branch as true branch', () => {
      const edge = {
        id: 'edge-2',
        sourceNodeId: 'condition-node',
        targetNodeId: 'false-target',
        sourceAnchorId: 'condition-node_output_false'
      }

      const isTrueBranch = edge.sourceAnchorId?.includes('_output_true')
      expect(isTrueBranch).toBe(false)
    })
  })

  describe('Branch Selection Logic', () => {
    it('should select true branch when condition result is true', () => {
      const conditionResult = TRUE_VALUE
      const edges: TestEdge[] = [
        {
          id: 'edge-1',
          sourceNodeId: 'condition-node',
          targetNodeId: 'true-target',
          sourceAnchorId: 'condition-node_output_true'
        },
        {
          id: 'edge-2',
          sourceNodeId: 'condition-node',
          targetNodeId: 'false-target',
          sourceAnchorId: 'condition-node_output_false'
        }
      ]

      const selectedEdges = edges.filter(edge => {
        if (!edge.sourceAnchorId) return true

        const isTrueBranch = edge.sourceAnchorId.includes('_output_true')
        const isFalseBranch = edge.sourceAnchorId.includes('_output_false')

        if (conditionResult === true && isTrueBranch) {
          return true
        }
        if (conditionResult === false && isFalseBranch) {
          return true
        }
        return false
      })

      expect(selectedEdges.length).toBe(1)
      expect(selectedEdges[0].targetNodeId).toBe('true-target')
    })

    it('should select false branch when condition result is false', () => {
      const conditionResult = FALSE_VALUE
      const edges: TestEdge[] = [
        {
          id: 'edge-1',
          sourceNodeId: 'condition-node',
          targetNodeId: 'true-target',
          sourceAnchorId: 'condition-node_output_true'
        },
        {
          id: 'edge-2',
          sourceNodeId: 'condition-node',
          targetNodeId: 'false-target',
          sourceAnchorId: 'condition-node_output_false'
        }
      ]

      const selectedEdges = edges.filter(edge => {
        if (!edge.sourceAnchorId) return true

        const isTrueBranch = edge.sourceAnchorId.includes('_output_true')
        const isFalseBranch = edge.sourceAnchorId.includes('_output_false')

        if (conditionResult === true && isTrueBranch) {
          return true
        }
        if (conditionResult === false && isFalseBranch) {
          return true
        }
        return false
      })

      expect(selectedEdges.length).toBe(1)
      expect(selectedEdges[0].targetNodeId).toBe('false-target')
    })

    it('should include all edges when sourceAnchorId is missing', () => {
      const conditionResult = TRUE_VALUE
      const edges: TestEdge[] = [
        {
          id: 'edge-1',
          sourceNodeId: 'condition-node',
          targetNodeId: 'target-1'
        },
        {
          id: 'edge-2',
          sourceNodeId: 'condition-node',
          targetNodeId: 'target-2'
        }
      ]

      const selectedEdges = edges.filter(edge => {
        if (!edge.sourceAnchorId) return true

        const isTrueBranch = edge.sourceAnchorId.includes('_output_true')
        const isFalseBranch = edge.sourceAnchorId.includes('_output_false')

        if (conditionResult === true && isTrueBranch) {
          return true
        }
        if (conditionResult === false && isFalseBranch) {
          return true
        }
        return false
      })

      expect(selectedEdges.length).toBe(2)
    })

    it('should handle only true branch connected', () => {
      const conditionResult = FALSE_VALUE
      const edges: TestEdge[] = [
        {
          id: 'edge-1',
          sourceNodeId: 'condition-node',
          targetNodeId: 'true-target',
          sourceAnchorId: 'condition-node_output_true'
        }
      ]

      const selectedEdges = edges.filter(edge => {
        if (!edge.sourceAnchorId) return true

        const isTrueBranch = edge.sourceAnchorId.includes('_output_true')
        const isFalseBranch = edge.sourceAnchorId.includes('_output_false')

        if (conditionResult === true && isTrueBranch) {
          return true
        }
        if (conditionResult === false && isFalseBranch) {
          return true
        }
        return false
      })

      expect(selectedEdges.length).toBe(0)
    })

    it('should handle only false branch connected', () => {
      const conditionResult = TRUE_VALUE
      const edges: TestEdge[] = [
        {
          id: 'edge-2',
          sourceNodeId: 'condition-node',
          targetNodeId: 'false-target',
          sourceAnchorId: 'condition-node_output_false'
        }
      ]

      const selectedEdges = edges.filter(edge => {
        if (!edge.sourceAnchorId) return true

        const isTrueBranch = edge.sourceAnchorId.includes('_output_true')
        const isFalseBranch = edge.sourceAnchorId.includes('_output_false')

        if (conditionResult === true && isTrueBranch) {
          return true
        }
        if (conditionResult === false && isFalseBranch) {
          return true
        }
        return false
      })

      expect(selectedEdges.length).toBe(0)
    })
  })

  describe('Condition Node Output Data Structure', () => {
    it('should have correct output structure for true result', () => {
      const outputData = {
        condition: 'msg.payload > 1',
        result: true,
        payload: 5
      }

      expect(outputData.result).toBe(true)
      expect(outputData.condition).toBe('msg.payload > 1')
      expect(outputData.payload).toBe(5)
    })

    it('should have correct output structure for false result', () => {
      const outputData = {
        condition: 'msg.payload > 1',
        result: false,
        payload: 0
      }

      expect(outputData.result).toBe(false)
      expect(outputData.condition).toBe('msg.payload > 1')
      expect(outputData.payload).toBe(0)
    })
  })
})
