import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useExecutionStore } from '@/stores/execution'

vi.mock('@/utils/dateUtils', () => ({
  toMillis: vi.fn(() => Date.now()),
  toDate: vi.fn(() => new Date()),
  toTimestamp17: vi.fn(() => '20240101120000000'),
}))

describe('useExecutionStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('初始状态', () => {
    it('应该有正确的初始值', () => {
      const store = useExecutionStore()

      expect(store.isRunning).toBe(false)
      expect(store.currentNodeId).toBeNull()
      expect(store.executionPath).toEqual([])
      expect(store.error).toBeNull()
      expect(store.lastExecutionTime).toBeNull()
      expect(store.breakpoint).toBeNull()
    })
  })

  describe('startExecution', () => {
    it('应该开始执行', () => {
      const store = useExecutionStore()

      store.startExecution()

      expect(store.isRunning).toBe(true)
      expect(store.error).toBeNull()
      expect(store.executionPath).toEqual([])
    })
  })

  describe('stopExecution', () => {
    it('应该停止执行', () => {
      const store = useExecutionStore()

      store.startExecution()
      store.stopExecution()

      expect(store.isRunning).toBe(false)
      expect(store.currentNodeId).toBeNull()
    })
  })

  describe('pauseExecution', () => {
    it('应该暂停执行并设置断点', () => {
      const store = useExecutionStore()

      store.startExecution()
      store.recordExecution('node-1', 'completed')
      store.pauseExecution('node-2')

      expect(store.isRunning).toBe(false)
      expect(store.breakpoint).not.toBeNull()
      expect(store.breakpoint?.nodeId).toBe('node-2')
    })
  })

  describe('startExecutionFromBreakpoint', () => {
    it('应该从断点恢复执行', () => {
      const store = useExecutionStore()

      const breakpoint = {
        nodeId: 'node-1',
        executionPath: [
          {
            nodeId: 'node-1',
            timestamp: '20240101120000000',
            status: 'completed' as const,
          },
        ],
        outputCache: new Map([['node-1', { data: 'test' }]]),
        timestamp: new Date(),
      }

      store.startExecutionFromBreakpoint(breakpoint)

      expect(store.isRunning).toBe(true)
      expect(store.executionPath).toHaveLength(1)
      expect(store.breakpoint).toBeNull()
    })
  })

  describe('resetExecution', () => {
    it('应该重置执行状态', () => {
      const store = useExecutionStore()

      store.startExecution()
      store.setCurrentNode('node-1')
      store.setError('测试错误')
      store.resetExecution()

      expect(store.isRunning).toBe(false)
      expect(store.currentNodeId).toBeNull()
      expect(store.executionPath).toEqual([])
      expect(store.error).toBeNull()
      expect(store.breakpoint).toBeNull()
    })
  })

  describe('setCurrentNode', () => {
    it('应该设置当前节点', () => {
      const store = useExecutionStore()

      store.setCurrentNode('node-1')
      expect(store.currentNodeId).toBe('node-1')

      store.setCurrentNode(null)
      expect(store.currentNodeId).toBeNull()
    })
  })

  describe('recordExecution', () => {
    it('应该记录执行路径', () => {
      const store = useExecutionStore()

      store.recordExecution('node-1', 'started')
      store.recordExecution('node-1', 'completed')

      expect(store.executionPath).toHaveLength(2)
      expect(store.executionPath[0].status).toBe('started')
      expect(store.executionPath[1].status).toBe('completed')
    })

    it('应该记录边ID', () => {
      const store = useExecutionStore()

      store.recordExecution('node-1', 'completed', 'edge-1')

      expect(store.executionPath[0].edgeId).toBe('edge-1')
    })
  })

  describe('setError', () => {
    it('应该设置错误并停止执行', () => {
      const store = useExecutionStore()

      store.startExecution()
      store.setError('执行失败')

      expect(store.error).toBe('执行失败')
      expect(store.isRunning).toBe(false)
    })
  })

  describe('clearError', () => {
    it('应该清除错误', () => {
      const store = useExecutionStore()

      store.setError('测试错误')
      store.clearError()

      expect(store.error).toBeNull()
    })
  })

  describe('outputCache', () => {
    it('应该设置和获取节点输出', () => {
      const store = useExecutionStore()

      store.setNodeOutput('node-1', { result: 'success' })

      expect(store.hasNodeOutput('node-1')).toBe(true)
      expect(store.getNodeOutput('node-1')).toEqual({ result: 'success' })
    })

    it('应该清除输出缓存', () => {
      const store = useExecutionStore()

      store.setNodeOutput('node-1', { data: 'test' })
      store.clearOutputCache()

      expect(store.hasNodeOutput('node-1')).toBe(false)
    })
  })

  describe('nodeDependencies', () => {
    it('应该设置和获取节点依赖', () => {
      const store = useExecutionStore()

      const dependencies = new Map([['node-2', ['node-1']]])
      store.setNodeDependencies(dependencies)

      expect(store.getNodeDependencies('node-2')).toEqual(['node-1'])
      expect(store.getNodeDependencies('node-3')).toEqual([])
    })
  })

  describe('计算属性', () => {
    it('hasError应该返回是否有错误', () => {
      const store = useExecutionStore()

      expect(store.hasError).toBe(false)

      store.setError('错误')
      expect(store.hasError).toBe(true)
    })

    it('executedNodeCount应该返回已完成节点数量', () => {
      const store = useExecutionStore()

      store.recordExecution('node-1', 'completed')
      store.recordExecution('node-2', 'completed')
      store.recordExecution('node-3', 'started')

      expect(store.executedNodeCount).toBe(2)
    })

    it('errorCount应该返回错误节点数量', () => {
      const store = useExecutionStore()

      store.recordExecution('node-1', 'error')
      store.recordExecution('node-2', 'completed')

      expect(store.errorCount).toBe(1)
    })

    it('startedNodeCount应该返回已开始节点数量', () => {
      const store = useExecutionStore()

      store.recordExecution('node-1', 'started')
      store.recordExecution('node-2', 'completed')

      expect(store.startedNodeCount).toBe(1)
    })

    it('hasBreakpoint应该返回是否有断点', () => {
      const store = useExecutionStore()

      expect(store.hasBreakpoint).toBe(false)

      store.pauseExecution('node-1')
      expect(store.hasBreakpoint).toBe(true)
    })
  })

  describe('$reset', () => {
    it('应该重置所有状态', () => {
      const store = useExecutionStore()

      store.startExecution()
      store.setCurrentNode('node-1')
      store.setError('错误')
      store.setNodeOutput('node-1', { data: 'test' })
      store.$reset()

      expect(store.isRunning).toBe(false)
      expect(store.currentNodeId).toBeNull()
      expect(store.executionPath).toEqual([])
      expect(store.error).toBeNull()
      expect(store.lastExecutionTime).toBeNull()
      expect(store.breakpoint).toBeNull()
    })
  })
})
