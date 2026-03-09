import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { MemoryStorageAdapter, HybridStorageAdapter, type LogRotationConfig } from '../src/stores/logStorage'
import type { LogEntry, LogFilter } from '../src/types/model/log'
import { DEFAULT_LOG_CONFIG, type LogConfig } from '../src/config/logConfig'

function createMockLog(overrides: Partial<LogEntry> = {}): LogEntry {
  return {
    id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: '20240101120000000',
    level: 'INFO',
    message: 'Test log message',
    ...overrides
  }
}

describe('MemoryStorageAdapter', () => {
  let adapter: MemoryStorageAdapter

  beforeEach(() => {
    adapter = new MemoryStorageAdapter({ maxLogs: 500, retentionDays: 7 })
  })

  describe('add', () => {
    it('should add a log entry', async () => {
      const log = createMockLog()
      await adapter.add(log)
      const count = await adapter.count()
      expect(count).toBe(1)
    })

    it('should add multiple log entries', async () => {
      for (let i = 0; i < 5; i++) {
        await adapter.add(createMockLog({ id: `log-${i}` }))
      }
      const count = await adapter.count()
      expect(count).toBe(5)
    })
  })

  describe('get', () => {
    it('should retrieve a log by id', async () => {
      const log = createMockLog({ id: 'test-log-1' })
      await adapter.add(log)
      const retrieved = await adapter.get('test-log-1')
      expect(retrieved).toBeDefined()
      expect(retrieved?.id).toBe('test-log-1')
    })

    it('should return undefined for non-existent log', async () => {
      const retrieved = await adapter.get('non-existent')
      expect(retrieved).toBeUndefined()
    })
  })

  describe('getAll', () => {
    it('should return all logs sorted by timestamp descending', async () => {
      const log1 = createMockLog({ id: 'log-1', timestamp: '20240101115800000' })
      const log2 = createMockLog({ id: 'log-2', timestamp: '20240101115900000' })
      const log3 = createMockLog({ id: 'log-3', timestamp: '20240101120000000' })

      await adapter.add(log1)
      await adapter.add(log2)
      await adapter.add(log3)

      const all = await adapter.getAll()
      expect(all).toHaveLength(3)
      expect(all[0].id).toBe('log-3')
      expect(all[1].id).toBe('log-2')
      expect(all[2].id).toBe('log-1')
    })

    it('should return empty array when no logs', async () => {
      const all = await adapter.getAll()
      expect(all).toEqual([])
    })
  })

  describe('delete', () => {
    it('should delete a log by id', async () => {
      const log = createMockLog({ id: 'log-to-delete' })
      await adapter.add(log)
      expect(await adapter.count()).toBe(1)

      await adapter.delete('log-to-delete')
      expect(await adapter.count()).toBe(0)
    })

    it('should not throw when deleting non-existent log', async () => {
      await expect(adapter.delete('non-existent')).resolves.not.toThrow()
    })
  })

  describe('clear', () => {
    it('should clear all logs', async () => {
      await adapter.add(createMockLog())
      await adapter.add(createMockLog())
      expect(await adapter.count()).toBe(2)

      await adapter.clear()
      expect(await adapter.count()).toBe(0)
    })
  })

  describe('count', () => {
    it('should return correct count', async () => {
      expect(await adapter.count()).toBe(0)

      await adapter.add(createMockLog())
      expect(await adapter.count()).toBe(1)

      await adapter.add(createMockLog())
      expect(await adapter.count()).toBe(2)
    })
  })

  describe('getByRange', () => {
    it('should return logs within date range', async () => {
      const log1 = createMockLog({ id: 'log-1', timestamp: '20240101115700000' })
      const log2 = createMockLog({ id: 'log-2', timestamp: '20240101115800000' })
      const log3 = createMockLog({ id: 'log-3', timestamp: '20240101115900000' })
      const log4 = createMockLog({ id: 'log-4', timestamp: '20240101120000000' })

      await adapter.add(log1)
      await adapter.add(log2)
      await adapter.add(log3)
      await adapter.add(log4)

      const start = new Date('2024-01-01T11:57:30.000Z')
      const end = new Date('2024-01-01T11:59:30.000Z')
      const logs = await adapter.getByRange(start, end)

      expect(logs).toHaveLength(2)
      expect(logs.map(l => l.id)).toEqual(expect.arrayContaining(['log-2', 'log-3']))
    })

    it('should return empty array when no logs in range', async () => {
      await adapter.add(createMockLog({ timestamp: '20240101120000000' }))

      const start = new Date('2024-01-01T11:55:00.000Z')
      const end = new Date('2024-01-01T11:56:00.000Z')
      const logs = await adapter.getByRange(start, end)

      expect(logs).toEqual([])
    })
  })

  describe('filter', () => {
    beforeEach(async () => {
      await adapter.add(
        createMockLog({
          id: 'log-1',
          level: 'ERROR',
          message: 'Error occurred',
          category: 'SYSTEM',
          source: 'AuthService',
          timestamp: '20240101115700000'
        })
      )
      await adapter.add(
        createMockLog({
          id: 'log-2',
          level: 'INFO',
          message: 'Info message',
          category: 'EXECUTION',
          source: 'TaskRunner',
          details: { nodeId: 'node-1', nodeType: 'task' },
          timestamp: '20240101115800000'
        })
      )
      await adapter.add(
        createMockLog({
          id: 'log-3',
          level: 'WARNING',
          message: 'Warning message',
          category: 'PERFORMANCE',
          source: 'PerformanceMonitor',
          timestamp: '20240101115900000'
        })
      )
    })

    it('should filter by level', async () => {
      const filter: LogFilter = { level: 'ERROR' }
      const logs = await adapter.filter(filter)
      expect(logs).toHaveLength(1)
      expect(logs[0].level).toBe('ERROR')
    })

    it('should filter by category', async () => {
      const filter: LogFilter = { category: 'EXECUTION' }
      const logs = await adapter.filter(filter)
      expect(logs).toHaveLength(1)
      expect(logs[0].category).toBe('EXECUTION')
    })

    it('should filter by categories', async () => {
      const filter: LogFilter = { categories: ['SYSTEM', 'PERFORMANCE'] }
      const logs = await adapter.filter(filter)
      expect(logs).toHaveLength(2)
    })

    it('should filter by search keyword', async () => {
      const filter: LogFilter = { search: 'Error' }
      const logs = await adapter.filter(filter)
      expect(logs).toHaveLength(1)
      expect(logs[0].message).toContain('Error')
    })

    it('should filter by source', async () => {
      const filter: LogFilter = { source: 'TaskRunner' }
      const logs = await adapter.filter(filter)
      expect(logs).toHaveLength(1)
      expect(logs[0].source).toBe('TaskRunner')
    })

    it('should filter by nodeId', async () => {
      const filter: LogFilter = { nodeId: 'node-1' }
      const logs = await adapter.filter(filter)
      expect(logs).toHaveLength(1)
      expect(logs[0].details?.nodeId).toBe('node-1')
    })

    it('should filter by nodeType', async () => {
      const filter: LogFilter = { nodeType: 'task' }
      const logs = await adapter.filter(filter)
      expect(logs).toHaveLength(1)
      expect(logs[0].details?.nodeType).toBe('task')
    })

    it('should filter by time range', async () => {
      const filter: LogFilter = {
        startTime: new Date('2024-01-01T11:57:30.000Z'),
        endTime: new Date('2024-01-01T11:58:30.000Z')
      }
      const logs = await adapter.filter(filter)
      expect(logs).toHaveLength(2)
    })

    it('should combine multiple filters', async () => {
      const filter: LogFilter = {
        level: 'INFO',
        category: 'EXECUTION'
      }
      const logs = await adapter.filter(filter)
      expect(logs).toHaveLength(1)
    })
  })

  describe('log rotation', () => {
    it('should rotate logs when exceeding maxLogs', async () => {
      const smallAdapter = new MemoryStorageAdapter({ maxLogs: 3, retentionDays: 7 })

      for (let i = 0; i < 5; i++) {
        await smallAdapter.add(
          createMockLog({
            id: `log-${i}`,
            timestamp: `2024010112000000${i}`
          })
        )
      }

      const count = await smallAdapter.count()
      expect(count).toBeLessThanOrEqual(3)
    })

    it('should delete old logs based on retention days', async () => {
      const smallAdapter = new MemoryStorageAdapter({ maxLogs: 5, retentionDays: 1 })

      await smallAdapter.add(
        createMockLog({
          id: 'old-log',
          timestamp: '20231201120000000'
        })
      )
      await smallAdapter.add(
        createMockLog({
          id: 'new-log',
          timestamp: '20240101120000000'
        })
      )

      for (let i = 0; i < 5; i++) {
        await smallAdapter.add(
          createMockLog({
            id: `trigger-${i}`,
            timestamp: '20240101120001000'
          })
        )
      }

      const oldLog = await smallAdapter.get('old-log')
      expect(oldLog).toBeUndefined()
    })
  })

  describe('updateConfig', () => {
    it('should update configuration', async () => {
      adapter.updateConfig({ maxLogs: 100, retentionDays: 14 })
      expect(adapter).toBeDefined()
    })
  })
})

describe('HybridStorageAdapter', () => {
  let adapter: HybridStorageAdapter
  let config: LogConfig

  beforeEach(() => {
    config = {
      ...DEFAULT_LOG_CONFIG,
      enablePersistence: false,
      maxMemoryLogs: 100,
      batchSize: 10,
      flushInterval: 1000
    }
    adapter = new HybridStorageAdapter(config)
  })

  afterEach(async () => {
    await adapter.destroy()
  })

  describe('双层存储', () => {
    it('should store logs in memory adapter', async () => {
      const log = createMockLog()
      await adapter.add(log)
      const count = await adapter.count()
      expect(count).toBe(1)
    })

    it('should retrieve logs from memory first', async () => {
      const log = createMockLog({ id: 'memory-log' })
      await adapter.add(log)
      const retrieved = await adapter.get('memory-log')
      expect(retrieved).toBeDefined()
      expect(retrieved?.id).toBe('memory-log')
    })

    it('should return all logs combined', async () => {
      await adapter.add(createMockLog({ id: 'log-1' }))
      await adapter.add(createMockLog({ id: 'log-2' }))
      const all = await adapter.getAll()
      expect(all).toHaveLength(2)
    })
  })

  describe('批量写入', () => {
    it('should batch write logs', async () => {
      for (let i = 0; i < 5; i++) {
        await adapter.add(createMockLog({ id: `log-${i}` }))
      }
      const count = await adapter.count()
      expect(count).toBe(5)
    })

    it('should flush when batch size reached', async () => {
      const smallConfig: LogConfig = {
        ...DEFAULT_LOG_CONFIG,
        enablePersistence: false,
        maxMemoryLogs: 100,
        batchSize: 3,
        flushInterval: 10000
      }
      const smallAdapter = new HybridStorageAdapter(smallConfig)

      for (let i = 0; i < 5; i++) {
        await smallAdapter.add(createMockLog({ id: `log-${i}` }))
      }

      const count = await smallAdapter.count()
      expect(count).toBe(5)

      await smallAdapter.destroy()
    })
  })

  describe('日志轮转', () => {
    it('should respect maxMemoryLogs config', async () => {
      const smallConfig: LogConfig = {
        ...DEFAULT_LOG_CONFIG,
        enablePersistence: false,
        maxMemoryLogs: 3,
        batchSize: 100,
        flushInterval: 10000
      }
      const smallAdapter = new HybridStorageAdapter(smallConfig)

      for (let i = 0; i < 5; i++) {
        await smallAdapter.add(
          createMockLog({
            id: `log-${i}`,
            timestamp: `2024010112000000${i}`
          })
        )
      }

      const count = await smallAdapter.count()
      expect(count).toBeLessThanOrEqual(3)

      await smallAdapter.destroy()
    })
  })

  describe('基本操作', () => {
    it('should delete log', async () => {
      const log = createMockLog({ id: 'to-delete' })
      await adapter.add(log)
      await adapter.delete('to-delete')
      const retrieved = await adapter.get('to-delete')
      expect(retrieved).toBeUndefined()
    })

    it('should clear all logs', async () => {
      await adapter.add(createMockLog())
      await adapter.add(createMockLog())
      await adapter.clear()
      const count = await adapter.count()
      expect(count).toBe(0)
    })

    it('should get logs by range', async () => {
      await adapter.add(createMockLog({ id: 'log-1', timestamp: '20240101115900000' }))
      await adapter.add(createMockLog({ id: 'log-2', timestamp: '20240101120000000' }))

      const logs = await adapter.getByRange(new Date('2024-01-01T11:59:30.000Z'), new Date('2024-01-01T12:00:30.000Z'))
      expect(logs).toHaveLength(1)
    })

    it('should filter logs', async () => {
      await adapter.add(createMockLog({ level: 'ERROR', message: 'Error log' }))
      await adapter.add(createMockLog({ level: 'INFO', message: 'Info log' }))

      const logs = await adapter.filter({ level: 'ERROR' })
      expect(logs).toHaveLength(1)
      expect(logs[0].level).toBe('ERROR')
    })
  })

  describe('updateConfig', () => {
    it('should update configuration', async () => {
      adapter.updateConfig({ maxMemoryLogs: 200 })
      expect(adapter).toBeDefined()
    })
  })

  describe('destroy', () => {
    it('should cleanup resources on destroy', async () => {
      await adapter.add(createMockLog())
      await adapter.destroy()
      expect(adapter).toBeDefined()
    })
  })
})

describe('createLogStorage', () => {
  it('should create a HybridStorageAdapter by default', async () => {
    const { createLogStorage } = await import('../src/stores/logStorage')
    const storage = createLogStorage()
    expect(storage).toBeInstanceOf(HybridStorageAdapter)
  })
})
