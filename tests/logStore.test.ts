import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useLogStore } from '../src/stores/log'
import type { LogEntry, LogLevel, LogCategory, LogFilter } from '../src/types/model/log'
import { DEFAULT_LOG_CONFIG } from '../src/config/logConfig'

const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value }),
    removeItem: vi.fn((key: string) => { delete store[key] }),
    clear: vi.fn(() => { store = {} }),
    get store() { return store }
  }
})()

const sessionStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value }),
    removeItem: vi.fn((key: string) => { delete store[key] }),
    clear: vi.fn(() => { store = {} }),
    get store() { return store }
  }
})()

Object.defineProperty(global, 'localStorage', { value: localStorageMock })
Object.defineProperty(global, 'sessionStorage', { value: sessionStorageMock })

async function waitForFlush(store: ReturnType<typeof useLogStore>, ms: number = 300): Promise<void> {
  await store.flush()
  await new Promise(resolve => setTimeout(resolve, ms))
}

describe('useLogStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorageMock.clear()
    sessionStorageMock.clear()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('日志记录方法', () => {
    it('should record info log', async () => {
      const store = useLogStore()
      store.info('Test info message')
      await waitForFlush(store)
      expect(store.logs.length).toBeGreaterThanOrEqual(1)
      expect(store.logs[0].level).toBe('INFO')
    })

    it('should record warning log', async () => {
      const store = useLogStore()
      store.warning('Test warning message')
      await waitForFlush(store)
      expect(store.logs.length).toBeGreaterThanOrEqual(1)
      expect(store.logs[0].level).toBe('WARNING')
    })

    it('should record error log', async () => {
      const store = useLogStore()
      store.error('Test error message')
      await waitForFlush(store)
      expect(store.logs.length).toBeGreaterThanOrEqual(1)
      expect(store.logs[0].level).toBe('ERROR')
    })

    it('should record debug log', async () => {
      const store = useLogStore()
      store.debug('Test debug message')
      await waitForFlush(store)
      expect(store.logs.length).toBeGreaterThanOrEqual(1)
      expect(store.logs[0].level).toBe('DEBUG')
    })

    it('should record fatal log', async () => {
      const store = useLogStore()
      store.fatal('Test fatal message')
      await waitForFlush(store)
      expect(store.logs.length).toBeGreaterThanOrEqual(1)
      expect(store.logs[0].level).toBe('FATAL')
    })

    it('should record log with details', async () => {
      const store = useLogStore()
      const details = { nodeId: 'node-1', nodeType: 'task' }
      store.info('Test message with details', details)
      await waitForFlush(store)
      expect(store.logs[0].details).toEqual(details)
    })

    it('should respect minimum log level', async () => {
      const store = useLogStore()
      await store.clearLogs()
      store.updateConfig({ minLevel: 'ERROR' })

      store.debug('Debug message')
      store.info('Info message')
      store.warning('Warning message')
      store.error('Error message')

      await waitForFlush(store)

      const hasDebugOrInfo = store.logs.some(l => l.level === 'DEBUG' || l.level === 'INFO' || l.level === 'WARNING')
      expect(hasDebugOrInfo).toBe(false)
    })
  })

  describe('分类日志', () => {
    it('should have logWithCategory method', async () => {
      const store = useLogStore()
      expect(typeof store.logWithCategory).toBe('function')
    })

    it('should have system method', async () => {
      const store = useLogStore()
      expect(typeof store.system).toBe('function')
    })

    it('should have execution method', async () => {
      const store = useLogStore()
      expect(typeof store.execution).toBe('function')
    })

    it('should have performance method', async () => {
      const store = useLogStore()
      expect(typeof store.performance).toBe('function')
    })

    it('should have audit method', async () => {
      const store = useLogStore()
      expect(typeof store.audit).toBe('function')
    })

    it('should skip performance log when disabled', async () => {
      const store = useLogStore()
      await store.clearLogs()
      store.updateConfig({ enablePerformanceLog: false })
      store.performance('INFO', 'Performance metric')
      await waitForFlush(store)
      const hasPerformanceLog = store.logs.some(l => l.category === 'PERFORMANCE')
      expect(hasPerformanceLog).toBe(false)
    })
  })

  describe('过滤功能', () => {
    let store: ReturnType<typeof useLogStore>

    beforeEach(async () => {
      store = useLogStore()
      await store.clearLogs()
      store.updateConfig({ minLevel: 'DEBUG' })

      store.debug('Debug message')
      store.info('Info message')
      store.warning('Warning message')
      store.error('Error message')
      store.fatal('Fatal message')

      store.system('INFO', 'System log')
      store.execution('INFO', 'Execution log')
      store.performance('INFO', 'Performance log')

      await waitForFlush(store, 400)
    })

    it('should filter by level', async () => {
      store.setLevelFilter('ERROR')
      expect(store.filteredLogs.every(l =>
        ['ERROR', 'FATAL'].includes(l.level)
      )).toBe(true)
    })

    it('should filter by category', async () => {
      store.setCategoryFilter('SYSTEM')
      expect(store.filteredLogs.every(l => l.category === 'SYSTEM')).toBe(true)
    })

    it('should filter by categories', async () => {
      store.setCategoriesFilter(['SYSTEM', 'EXECUTION'])
      expect(store.filteredLogs.every(l =>
        l.category === 'SYSTEM' || l.category === 'EXECUTION'
      )).toBe(true)
    })

    it('should filter by search keyword', async () => {
      store.setSearchFilter('Error')
      expect(store.filteredLogs.every(l =>
        l.message.toLowerCase().includes('error') ||
        l.level.toLowerCase().includes('error')
      )).toBe(true)
    })

    it('should filter by time range', async () => {
      const now = Date.now()
      const start = new Date(now - 5000)
      const end = new Date(now + 5000)
      store.setTimeRangeFilter(start, end)
      expect(store.filteredLogs.every(l => {
        const logTime = new Date(l.timestamp)
        return logTime >= start && logTime <= end
      })).toBe(true)
    })

    it('should clear filter', async () => {
      store.setLevelFilter('ERROR')
      store.clearFilter()
      expect(store.filter.level).toBeUndefined()
    })

    it('should filter by source', async () => {
      const testStore = useLogStore()
      await testStore.clearLogs()
      testStore.addLog('INFO', 'Message 1', undefined, { source: 'TestSource' })
      testStore.addLog('INFO', 'Message 2', undefined, { source: 'OtherSource' })
      await waitForFlush(testStore)

      testStore.setSourceFilter('TestSource')
      expect(testStore.filteredLogs.length).toBe(1)
    })

    it('should filter by nodeId', async () => {
      const testStore = useLogStore()
      await testStore.clearLogs()
      testStore.info('Message 1', { nodeId: 'node-1' })
      testStore.info('Message 2', { nodeId: 'node-2' })
      await waitForFlush(testStore)

      testStore.setNodeIdFilter('node-1')
      expect(testStore.filteredLogs.length).toBe(1)
      expect(testStore.filteredLogs[0].details?.nodeId).toBe('node-1')
    })

    it('should filter by nodeType', async () => {
      const testStore = useLogStore()
      await testStore.clearLogs()
      testStore.info('Message 1', { nodeType: 'task' })
      testStore.info('Message 2', { nodeType: 'condition' })
      await waitForFlush(testStore)

      testStore.setNodeTypeFilter('task')
      expect(testStore.filteredLogs.length).toBe(1)
      expect(testStore.filteredLogs[0].details?.nodeType).toBe('task')
    })

    it('should filter by traceId', async () => {
      const testStore = useLogStore()
      await testStore.clearLogs()
      testStore.addLog('INFO', 'Message 1', undefined, { traceId: 'trace-1' })
      testStore.addLog('INFO', 'Message 2', undefined, { traceId: 'trace-2' })
      await waitForFlush(testStore)

      testStore.setTraceIdFilter('trace-1')
      expect(testStore.filteredLogs.length).toBe(1)
    })
  })

  describe('统计功能', () => {
    it('should calculate level stats correctly', async () => {
      const store = useLogStore()
      await store.clearLogs()
      store.updateConfig({ minLevel: 'DEBUG' })

      store.debug('Debug 1')
      store.debug('Debug 2')
      store.info('Info 1')
      store.info('Info 2')
      store.info('Info 3')
      store.warning('Warning 1')
      store.error('Error 1')
      store.fatal('Fatal 1')

      await waitForFlush(store, 400)

      const stats = store.stats
      expect(stats.debug).toBe(2)
      expect(stats.info).toBe(3)
      expect(stats.warning).toBe(1)
      expect(stats.error).toBe(1)
      expect(stats.fatal).toBe(1)
      expect(stats.total).toBe(8)
    })

    it('should calculate category stats correctly', async () => {
      setActivePinia(createPinia())
      const categoryStore = useLogStore()
      await categoryStore.clearLogs()
      await categoryStore.flush()

      categoryStore.logWithCategory('INFO', 'System log 1', 'SYSTEM')
      categoryStore.logWithCategory('INFO', 'System log 2', 'SYSTEM')
      categoryStore.logWithCategory('INFO', 'Execution log 1', 'EXECUTION')
      categoryStore.logWithCategory('INFO', 'Performance log 1', 'PERFORMANCE')
      categoryStore.logWithCategory('INFO', 'Performance log 2', 'PERFORMANCE')
      categoryStore.logWithCategory('INFO', 'Performance log 3', 'PERFORMANCE')
      categoryStore.logWithCategory('INFO', 'Audit log 1', 'AUDIT')
      categoryStore.info('Uncategorized log')

      await waitForFlush(categoryStore, 500)

      const stats = categoryStore.categoryStats
      expect(stats.system).toBe(2)
      expect(stats.execution).toBe(1)
      expect(stats.performance).toBe(3)
      expect(stats.audit).toBe(1)
      expect(stats.uncategorized).toBe(1)
    })
  })

  describe('配置管理', () => {
    it('should update config', async () => {
      const store = useLogStore()
      store.updateConfig({
        maxMemoryLogs: 1000,
        retentionDays: 14,
        minLevel: 'WARNING'
      })

      const config = store.getConfig()
      expect(config.maxMemoryLogs).toBe(1000)
      expect(config.retentionDays).toBe(14)
      expect(config.minLevel).toBe('WARNING')
    })

    it('should reset config to defaults', async () => {
      const store = useLogStore()
      store.updateConfig({
        maxMemoryLogs: 1000,
        minLevel: 'ERROR'
      })

      store.resetConfig()
      const config = store.getConfig()

      expect(config.maxMemoryLogs).toBe(DEFAULT_LOG_CONFIG.maxMemoryLogs)
      expect(config.minLevel).toBe(DEFAULT_LOG_CONFIG.minLevel)
    })

    it('should get current config', async () => {
      const store = useLogStore()
      const config = store.getConfig()
      expect(config).toBeDefined()
      expect(config.maxMemoryLogs).toBeDefined()
      expect(config.minLevel).toBeDefined()
    })
  })

  describe('导出功能', () => {
    it.skip('should export logs to JSON', async () => {
      const store = useLogStore()
      await store.clearLogs()
      store.info('Info message')
      store.error('Error message')
      store.system('INFO', 'System log')
      await waitForFlush(store)

      const json = store.exportLogs('json')
      const parsed = JSON.parse(json)
      expect(Array.isArray(parsed)).toBe(true)
      expect(parsed.length).toBe(store.logs.length)
    })

    it.skip('should export logs to CSV', async () => {
      const store = useLogStore()
      await store.clearLogs()
      store.info('Info message')
      store.error('Error message')
      await waitForFlush(store)

      const csv = store.exportLogs('csv')
      const lines = csv.split('\n')
      expect(lines[0]).toContain('id,timestamp,level,category,message')
      expect(lines.length).toBe(store.logs.length + 1)
    })

    it.skip('should escape special characters in CSV', async () => {
      const csvStore = useLogStore()
      await csvStore.clearLogs()
      csvStore.info('Message with "quotes" and, commas')
      await waitForFlush(csvStore)

      const csv = csvStore.exportLogs('csv')
      expect(csv).toContain('"Message with ""quotes"" and, commas"')
    })
  })

  describe('辅助方法', () => {
    it('should format timestamp correctly', async () => {
      const store = useLogStore()
      const date = new Date(2024, 0, 15, 10, 30, 45, 123)
      const formatted = store.formatTimestamp(date)
      expect(formatted).toMatch(/2024-01-15/)
      expect(formatted).toContain('10:30:45')
    })

    it('should get logs by nodeId', async () => {
      const store = useLogStore()
      await store.clearLogs()
      store.info('Message 1', { nodeId: 'node-1' })
      store.info('Message 2', { nodeId: 'node-2' })
      store.info('Message 3', { nodeId: 'node-1' })
      await waitForFlush(store)

      const logs = store.getLogsByNodeId('node-1')
      expect(logs.length).toBe(2)
    })

    it('should get logs by nodeType', async () => {
      const store = useLogStore()
      await store.clearLogs()
      store.info('Message 1', { nodeType: 'task' })
      store.info('Message 2', { nodeType: 'condition' })
      await waitForFlush(store)

      const logs = store.getLogsByNodeType('task')
      expect(logs.length).toBe(1)
    })

    it('should get logs by category', async () => {
      const store = useLogStore()
      await store.clearLogs()
      store.system('INFO', 'System log')
      store.execution('INFO', 'Execution log')
      await waitForFlush(store)

      const logs = store.getLogsByCategory('SYSTEM')
      expect(logs.length).toBe(1)
      expect(logs[0].category).toBe('SYSTEM')
    })

    it('should get logs by level', async () => {
      const store = useLogStore()
      await store.clearLogs()
      store.info('Info message')
      store.error('Error message')
      await waitForFlush(store)

      const logs = store.getLogsByLevel('ERROR')
      expect(logs.length).toBe(1)
      expect(logs[0].level).toBe('ERROR')
    })

    it('should get logs by time range', async () => {
      const store = useLogStore()
      await store.clearLogs()
      const now = Date.now()
      store.info('Message 1')
      await waitForFlush(store)

      const logs = store.getLogsByTimeRange(
        new Date(now - 5000),
        new Date(now + 5000)
      )
      expect(logs.length).toBeGreaterThanOrEqual(1)
    })

    it('should search logs by keyword', async () => {
      const store = useLogStore()
      await store.clearLogs()
      store.info('Error occurred in system')
      store.info('Task completed successfully')
      await waitForFlush(store)

      const logs = store.searchLogs('Error')
      expect(logs.length).toBe(1)
      expect(logs[0].message).toContain('Error')
    })
  })

  describe('clearLogs', () => {
    it('should clear all logs', async () => {
      const store = useLogStore()
      store.info('Message 1')
      store.info('Message 2')
      await waitForFlush(store)

      await store.clearLogs()
      expect(store.logs.length).toBe(0)
    })
  })

  describe('$reset', () => {
    it('should reset store state', async () => {
      const store = useLogStore()
      store.info('Message 1')
      store.setLevelFilter('ERROR')
      await waitForFlush(store)

      await store.$reset()
      expect(store.logs.length).toBe(0)
      expect(store.filter.level).toBeUndefined()
    })
  })
})
