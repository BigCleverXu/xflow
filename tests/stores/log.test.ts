import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useLogStore } from '@/stores/log'
import type { LogLevel, LogCategory } from '@/types/model/log'

vi.mock('@/api/log', () => ({
  getLogsByExecution: vi.fn(),
  getLogsByTraceId: vi.fn(),
  getLogsByInstanceId: vi.fn(),
}))

vi.mock('@/utils/dateUtils', () => ({
  toDate: vi.fn(() => new Date()),
  toMillis: vi.fn(() => Date.now()),
  subtract: vi.fn(),
  isBefore: vi.fn(() => false),
  isAfter: vi.fn(() => false),
  parse: vi.fn((str) => new Date(str)),
  format: vi.fn((date, fmt) => '2024-01-01 12:00:00.000'),
  toTimestamp17: vi.fn((ts) => ts || '20240101120000000'),
}))

describe('useLogStore', () => {
  let store: ReturnType<typeof useLogStore>

  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    store = useLogStore()
  })

  describe('初始状态', () => {
    it('应该有正确的初始值', () => {
      expect(store.logs).toEqual([])
      expect(store.filter).toEqual({})
      expect(store.loading).toBe(false)
      expect(store.errorMessage).toBeNull()
      expect(store.pagination).toEqual({
        page: 1,
        limit: 20,
        total: 0,
      })
    })
  })

  describe('setFilter', () => {
    it('应该设置过滤器', () => {
      store.setFilter({ level: 'ERROR' as LogLevel })
      expect(store.filter.level).toBe('ERROR')
    })
  })

  describe('setLevelFilter', () => {
    it('应该设置日志级别过滤器', () => {
      store.setLevelFilter('WARNING' as LogLevel)
      expect(store.filter.level).toBe('WARNING')
    })
  })

  describe('setSearchFilter', () => {
    it('应该设置搜索过滤器', () => {
      store.setSearchFilter('error')
      expect(store.filter.search).toBe('error')
    })
  })

  describe('setNodeIdFilter', () => {
    it('应该设置节点ID过滤器', () => {
      store.setNodeIdFilter('node-1')
      expect(store.filter.nodeId).toBe('node-1')
    })
  })

  describe('setNodeTypeFilter', () => {
    it('应该设置节点类型过滤器', () => {
      store.setNodeTypeFilter('http-node')
      expect(store.filter.nodeType).toBe('http-node')
    })
  })

  describe('setCategoryFilter', () => {
    it('应该设置分类过滤器', () => {
      store.setCategoryFilter('EXECUTION' as LogCategory)
      expect(store.filter.category).toBe('EXECUTION')
    })
  })

  describe('setCategoriesFilter', () => {
    it('应该设置多个分类过滤器', () => {
      store.setCategoriesFilter([
        'SYSTEM' as LogCategory,
        'EXECUTION' as LogCategory,
      ])
      expect(store.filter.categories).toHaveLength(2)
    })
  })

  describe('setTimeRangeFilter', () => {
    it('应该设置时间范围过滤器', () => {
      store.setTimeRangeFilter('2024-01-01', '2024-01-02')
      expect(store.filter.startTime).toBe('2024-01-01')
      expect(store.filter.endTime).toBe('2024-01-02')
    })
  })

  describe('setSourceFilter', () => {
    it('应该设置来源过滤器', () => {
      store.setSourceFilter('http-executor')
      expect(store.filter.source).toBe('http-executor')
    })
  })

  describe('setTraceIdFilter', () => {
    it('应该设置追踪ID过滤器', () => {
      store.setTraceIdFilter('trace-123')
      expect(store.filter.traceId).toBe('trace-123')
    })
  })

  describe('clearFilter', () => {
    it('应该清除所有过滤器', () => {
      store.setFilter({ level: 'ERROR' as LogLevel, search: 'test' })
      store.clearFilter()
      expect(store.filter).toEqual({})
    })
  })

  describe('filteredLogs', () => {
    beforeEach(() => {
      store.logs = [
        {
          id: '1',
          timestamp: '20240101120000000',
          level: 'INFO' as LogLevel,
          message: '信息日志',
          category: 'SYSTEM' as LogCategory,
        },
        {
          id: '2',
          timestamp: '20240101120100000',
          level: 'ERROR' as LogLevel,
          message: '错误日志',
          category: 'EXECUTION' as LogCategory,
        },
        {
          id: '3',
          timestamp: '20240101120200000',
          level: 'WARNING' as LogLevel,
          message: '警告日志',
          category: 'SYSTEM' as LogCategory,
        },
      ] as any
    })

    it('应该根据级别过滤日志', () => {
      store.setLevelFilter('WARNING' as LogLevel)
      const filtered = store.filteredLogs
      expect(filtered.length).toBe(2)
      expect(
        filtered.every((l) => ['WARNING', 'ERROR', 'FATAL'].includes(l.level)),
      ).toBe(true)
    })

    it('应该根据分类过滤日志', () => {
      store.setCategoryFilter('SYSTEM' as LogCategory)
      const filtered = store.filteredLogs
      expect(filtered.length).toBe(2)
      expect(filtered.every((l) => l.category === 'SYSTEM')).toBe(true)
    })

    it('应该根据搜索关键词过滤日志', () => {
      store.setSearchFilter('错误')
      const filtered = store.filteredLogs
      expect(filtered.length).toBe(1)
      expect(filtered[0].message).toBe('错误日志')
    })

    it('应该根据多个分类过滤日志', () => {
      store.setCategoriesFilter(['SYSTEM' as LogCategory])
      const filtered = store.filteredLogs
      expect(filtered.length).toBe(2)
    })

    it('应该根据节点ID过滤日志', () => {
      store.logs = [
        {
          id: '1',
          timestamp: '20240101120000000',
          level: 'INFO' as LogLevel,
          message: 'test',
          details: { nodeId: 'node-1' },
        },
        {
          id: '2',
          timestamp: '20240101120100000',
          level: 'INFO' as LogLevel,
          message: 'test',
          details: { nodeId: 'node-2' },
        },
      ] as any
      store.setNodeIdFilter('node-1')
      const filtered = store.filteredLogs
      expect(filtered.length).toBe(1)
    })

    it('应该根据节点类型过滤日志', () => {
      store.logs = [
        {
          id: '1',
          timestamp: '20240101120000000',
          level: 'INFO' as LogLevel,
          message: 'test',
          details: { nodeType: 'http-node' },
        },
        {
          id: '2',
          timestamp: '20240101120100000',
          level: 'INFO' as LogLevel,
          message: 'test',
          details: { nodeType: 'condition-node' },
        },
      ] as any
      store.setNodeTypeFilter('http-node')
      const filtered = store.filteredLogs
      expect(filtered.length).toBe(1)
    })

    it('应该根据来源过滤日志', () => {
      store.logs = [
        {
          id: '1',
          timestamp: '20240101120000000',
          level: 'INFO' as LogLevel,
          message: 'test',
          source: 'http-executor',
        },
        {
          id: '2',
          timestamp: '20240101120100000',
          level: 'INFO' as LogLevel,
          message: 'test',
          source: 'condition-executor',
        },
      ] as any
      store.setSourceFilter('http-executor')
      const filtered = store.filteredLogs
      expect(filtered.length).toBe(1)
    })

    it('应该根据追踪ID过滤日志', () => {
      store.logs = [
        {
          id: '1',
          timestamp: '20240101120000000',
          level: 'INFO' as LogLevel,
          message: 'test',
          traceId: 'trace-1',
        },
        {
          id: '2',
          timestamp: '20240101120100000',
          level: 'INFO' as LogLevel,
          message: 'test',
          traceId: 'trace-2',
        },
      ] as any
      store.setTraceIdFilter('trace-1')
      const filtered = store.filteredLogs
      expect(filtered.length).toBe(1)
    })
  })

  describe('stats', () => {
    it('应该计算日志统计', () => {
      store.logs = [
        {
          id: '1',
          level: 'INFO' as LogLevel,
          timestamp: '20240101120000000',
          message: '',
        },
        {
          id: '2',
          level: 'ERROR' as LogLevel,
          timestamp: '20240101120100000',
          message: '',
        },
        {
          id: '3',
          level: 'WARNING' as LogLevel,
          timestamp: '20240101120200000',
          message: '',
        },
        {
          id: '4',
          level: 'DEBUG' as LogLevel,
          timestamp: '20240101120300000',
          message: '',
        },
      ] as any

      const stats = store.stats
      expect(stats.total).toBe(4)
      expect(stats.info).toBe(1)
      expect(stats.error).toBe(1)
      expect(stats.warning).toBe(1)
      expect(stats.debug).toBe(1)
    })
  })

  describe('categoryStats', () => {
    it('应该计算分类统计', () => {
      store.logs = [
        {
          id: '1',
          level: 'INFO' as LogLevel,
          timestamp: '20240101120000000',
          message: '',
          category: 'SYSTEM' as LogCategory,
        },
        {
          id: '2',
          level: 'ERROR' as LogLevel,
          timestamp: '20240101120100000',
          message: '',
          category: 'EXECUTION' as LogCategory,
        },
        {
          id: '3',
          level: 'WARNING' as LogLevel,
          timestamp: '20240101120200000',
          message: '',
        },
      ] as any

      const stats = store.categoryStats
      expect(stats.system).toBe(1)
      expect(stats.execution).toBe(1)
      expect(stats.uncategorized).toBe(1)
    })
  })

  describe('getLogsByNodeId', () => {
    it('应该根据节点ID获取日志', () => {
      store.logs = [
        {
          id: '1',
          level: 'INFO' as LogLevel,
          timestamp: '20240101120000000',
          message: '',
          details: { nodeId: 'node-1' },
        },
        {
          id: '2',
          level: 'ERROR' as LogLevel,
          timestamp: '20240101120100000',
          message: '',
          details: { nodeId: 'node-2' },
        },
      ] as any

      const logs = store.getLogsByNodeId('node-1')
      expect(logs.length).toBe(1)
    })
  })

  describe('getLogsByNodeType', () => {
    it('应该根据节点类型获取日志', () => {
      store.logs = [
        {
          id: '1',
          level: 'INFO' as LogLevel,
          timestamp: '20240101120000000',
          message: '',
          details: { nodeType: 'http-node' },
        },
        {
          id: '2',
          level: 'ERROR' as LogLevel,
          timestamp: '20240101120100000',
          message: '',
          details: { nodeType: 'condition-node' },
        },
      ] as any

      const logs = store.getLogsByNodeType('http-node')
      expect(logs.length).toBe(1)
    })
  })

  describe('getLogsByCategory', () => {
    it('应该根据分类获取日志', () => {
      store.logs = [
        {
          id: '1',
          level: 'INFO' as LogLevel,
          timestamp: '20240101120000000',
          message: '',
          category: 'SYSTEM' as LogCategory,
        },
        {
          id: '2',
          level: 'ERROR' as LogLevel,
          timestamp: '20240101120100000',
          message: '',
          category: 'EXECUTION' as LogCategory,
        },
      ] as any

      const logs = store.getLogsByCategory('SYSTEM')
      expect(logs.length).toBe(1)
    })
  })

  describe('formatTimestamp', () => {
    it('应该格式化时间戳', () => {
      const date = new Date('2024-01-01T12:00:00')
      const formatted = store.formatTimestamp(date)
      expect(formatted).toBe('2024-01-01 12:00:00.000')
    })
  })

  describe('$reset', () => {
    it('应该重置所有状态', async () => {
      store.logs = [{ id: '1' }] as any
      store.filter = { level: 'ERROR' as LogLevel }
      store.errorMessage = '错误'

      await store.$reset()

      expect(store.logs).toEqual([])
      expect(store.filter).toEqual({})
      expect(store.errorMessage).toBeNull()
      expect(store.loading).toBe(false)
    })
  })
})
