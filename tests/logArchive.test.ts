import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import LogArchiveService, {
  logArchiveService,
  type ExportOptions,
  type ArchiveMetadata
} from '../src/services/logArchive'
import type { LogEntry, LogLevel, LogCategory } from '../src/types/model/log'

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

Object.defineProperty(global, 'localStorage', { value: localStorageMock })

function createMockLog(overrides: Partial<LogEntry> = {}): LogEntry {
  return {
    id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date(),
    level: 'INFO',
    message: 'Test log message',
    ...overrides
  }
}

function createMockLogs(count: number, overrides: Partial<LogEntry> = {}): LogEntry[] {
  return Array.from({ length: count }, (_, i) =>
    createMockLog({
      id: `log-${i}`,
      timestamp: new Date(Date.now() - i * 1000),
      ...overrides
    })
  )
}

describe('LogArchiveService', () => {
  let service: LogArchiveService

  beforeEach(() => {
    localStorageMock.clear()
    service = new LogArchiveService()
    service.resetStats()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('exportToJson', () => {
    it('should export logs to formatted JSON', () => {
      const logs = createMockLogs(3)
      const json = service.exportToJson(logs)

      expect(json).toBeDefined()
      const parsed = JSON.parse(json)
      expect(parsed.metadata).toBeDefined()
      expect(parsed.logs).toHaveLength(3)
    })

    it('should export logs without metadata when disabled', () => {
      const logs = createMockLogs(2)
      const json = service.exportToJson(logs, { includeMetadata: false })

      const parsed = JSON.parse(json)
      expect(Array.isArray(parsed)).toBe(true)
      expect(parsed).toHaveLength(2)
    })

    it('should export compact JSON when pretty is false', () => {
      const logs = createMockLogs(2)
      const compactJson = service.exportToJson(logs, { pretty: false })
      const prettyJson = service.exportToJson(logs, { pretty: true })

      expect(compactJson.length).toBeLessThan(prettyJson.length)
      expect(compactJson).not.toContain('\n  ')
    })

    it('should include metadata with correct structure', () => {
      const logs = [
        createMockLog({ level: 'ERROR', category: 'SYSTEM' }),
        createMockLog({ level: 'INFO', category: 'EXECUTION' }),
        createMockLog({ level: 'WARNING' })
      ]

      const json = service.exportToJson(logs)
      const parsed = JSON.parse(json)

      expect(parsed.metadata.exportedAt).toBeDefined()
      expect(parsed.metadata.totalLogs).toBe(3)
      expect(parsed.metadata.levelStats).toBeDefined()
      expect(parsed.metadata.categoryStats).toBeDefined()
      expect(parsed.metadata.dateRange).toBeDefined()
    })

    it('should correctly calculate level stats in metadata', () => {
      const logs = [
        createMockLog({ level: 'DEBUG' }),
        createMockLog({ level: 'DEBUG' }),
        createMockLog({ level: 'INFO' }),
        createMockLog({ level: 'ERROR' }),
        createMockLog({ level: 'ERROR' }),
        createMockLog({ level: 'ERROR' })
      ]

      const json = service.exportToJson(logs)
      const parsed = JSON.parse(json)

      expect(parsed.metadata.levelStats.DEBUG).toBe(2)
      expect(parsed.metadata.levelStats.INFO).toBe(1)
      expect(parsed.metadata.levelStats.ERROR).toBe(3)
      expect(parsed.metadata.levelStats.WARNING).toBe(0)
      expect(parsed.metadata.levelStats.FATAL).toBe(0)
    })

    it('should correctly calculate category stats in metadata', () => {
      const logs = [
        createMockLog({ category: 'SYSTEM' }),
        createMockLog({ category: 'SYSTEM' }),
        createMockLog({ category: 'EXECUTION' }),
        createMockLog({ category: 'PERFORMANCE' }),
        createMockLog({})
      ]

      const json = service.exportToJson(logs)
      const parsed = JSON.parse(json)

      expect(parsed.metadata.categoryStats.SYSTEM).toBe(2)
      expect(parsed.metadata.categoryStats.EXECUTION).toBe(1)
      expect(parsed.metadata.categoryStats.PERFORMANCE).toBe(1)
      expect(parsed.metadata.categoryStats.UNCATEGORIZED).toBe(1)
    })

    it('should correctly calculate date range in metadata', () => {
      const now = Date.now()
      const logs = [
        createMockLog({ timestamp: new Date(now - 5000) }),
        createMockLog({ timestamp: new Date(now - 3000) }),
        createMockLog({ timestamp: new Date(now - 1000) })
      ]

      const json = service.exportToJson(logs)
      const parsed = JSON.parse(json)

      expect(parsed.metadata.dateRange.start).toBeDefined()
      expect(parsed.metadata.dateRange.end).toBeDefined()
    })

    it('should handle empty logs array', () => {
      const json = service.exportToJson([])
      const parsed = JSON.parse(json)

      expect(parsed.metadata.totalLogs).toBe(0)
      expect(parsed.logs).toHaveLength(0)
    })

    it('should serialize Date objects to ISO strings', () => {
      const date = new Date('2024-01-15T10:30:00.000Z')
      const logs = [createMockLog({ timestamp: date })]

      const json = service.exportToJson(logs)
      const parsed = JSON.parse(json)

      expect(parsed.logs[0].timestamp).toBe(date.toISOString())
    })
  })

  describe('exportToCsv', () => {
    it('should export logs to CSV with headers', () => {
      const logs = createMockLogs(3)
      const csv = service.exportToCsv(logs)

      const lines = csv.split('\n')
      expect(lines.some(line => line.includes('id,timestamp,level,category,message'))).toBe(true)
    })

    it('should include metadata as comments when enabled', () => {
      const logs = createMockLogs(2)
      const csv = service.exportToCsv(logs, { includeMetadata: true })

      expect(csv).toContain('# Export Metadata')
      expect(csv).toContain('# Exported At:')
      expect(csv).toContain('# Total Logs:')
      expect(csv).toContain('# Date Range:')
      expect(csv).toContain('# Level Stats:')
    })

    it('should not include metadata when disabled', () => {
      const logs = createMockLogs(2)
      const csv = service.exportToCsv(logs, { includeMetadata: false })

      expect(csv).not.toContain('# Export Metadata')
      expect(csv).not.toContain('# Total Logs:')
    })

    it('should escape fields containing commas', () => {
      const logs = [createMockLog({ message: 'Message with, comma' })]
      const csv = service.exportToCsv(logs)

      expect(csv).toContain('"Message with, comma"')
    })

    it('should escape fields containing quotes', () => {
      const logs = [createMockLog({ message: 'Message with "quotes"' })]
      const csv = service.exportToCsv(logs)

      expect(csv).toContain('""quotes""')
    })

    it('should escape fields containing newlines', () => {
      const logs = [createMockLog({ message: 'Message with\nnewline' })]
      const csv = service.exportToCsv(logs)

      expect(csv).toContain('"Message with\nnewline"')
    })

    it('should handle null and undefined fields', () => {
      const logs = [createMockLog({ category: undefined, source: undefined })]
      const csv = service.exportToCsv(logs)

      expect(csv).toBeDefined()
    })

    it('should serialize details object to JSON string', () => {
      const logs = [createMockLog({ details: { nodeId: 'node-1', count: 5 } })]
      const csv = service.exportToCsv(logs)

      expect(csv).toContain('nodeId')
      expect(csv).toContain('node-1')
    })

    it('should handle empty logs array', () => {
      const csv = service.exportToCsv([])
      const lines = csv.split('\n')

      expect(lines.some(line => line.includes('Total Logs: 0'))).toBe(true)
    })
  })

  describe('getArchiveStats', () => {
    it('should return initial stats', () => {
      const stats = service.getArchiveStats()

      expect(stats.totalExports).toBe(0)
      expect(stats.lastExportAt).toBeNull()
      expect(stats.totalLogsExported).toBe(0)
      expect(stats.exportsByFormat.json).toBe(0)
      expect(stats.exportsByFormat.csv).toBe(0)
    })

    it('should track export statistics', () => {
      const logs = createMockLogs(5)
      service.archiveLogs(logs, 'json')

      const stats = service.getArchiveStats()
      expect(stats.totalExports).toBe(1)
      expect(stats.lastExportAt).toBeDefined()
      expect(stats.totalLogsExported).toBe(5)
      expect(stats.exportsByFormat.json).toBe(1)
    })

    it('should track multiple exports', () => {
      const logs1 = createMockLogs(3)
      const logs2 = createMockLogs(7)

      service.archiveLogs(logs1, 'json')
      service.archiveLogs(logs2, 'csv')

      const stats = service.getArchiveStats()
      expect(stats.totalExports).toBe(2)
      expect(stats.totalLogsExported).toBe(10)
      expect(stats.exportsByFormat.json).toBe(1)
      expect(stats.exportsByFormat.csv).toBe(1)
    })
  })

  describe('resetStats', () => {
    it('should reset all statistics', () => {
      const logs = createMockLogs(5)
      service.archiveLogs(logs, 'json')
      service.resetStats()

      const stats = service.getArchiveStats()
      expect(stats.totalExports).toBe(0)
      expect(stats.lastExportAt).toBeNull()
      expect(stats.totalLogsExported).toBe(0)
    })
  })

  describe('previewExport', () => {
    it('should preview JSON export with limited lines', () => {
      const logs = createMockLogs(100)
      const preview = service.previewExport(logs, 'json', 20)

      const lines = preview.split('\n')
      expect(lines.length).toBeLessThanOrEqual(21)
      expect(preview).toContain('... (truncated)')
    })

    it('should preview CSV export with limited lines', () => {
      const logs = createMockLogs(100)
      const preview = service.previewExport(logs, 'csv', 10)

      const lines = preview.split('\n')
      expect(lines.length).toBeLessThanOrEqual(11)
    })

    it('should not truncate if content is within limit', () => {
      const logs = createMockLogs(3)
      const preview = service.previewExport(logs, 'json', 50)

      expect(preview).not.toContain('... (truncated)')
    })

    it('should return complete content for small exports', () => {
      const logs = createMockLogs(2)
      const preview = service.previewExport(logs, 'json')

      const parsed = JSON.parse(preview.split('\n...')[0])
      expect(parsed.logs.length).toBe(2)
    })
  })

  describe('generateFilename', () => {
    it('should generate filename with timestamp', () => {
      const filename = service.generateFilename('my-logs', 'json')

      expect(filename).toMatch(/^my-logs-.*\.json$/)
      expect(filename).toContain('-')
    })

    it('should use default prefix if not specified', () => {
      const filename = service.generateFilename(undefined, 'csv')

      expect(filename).toMatch(/^logs-.*\.csv$/)
    })

    it('should support both json and csv formats', () => {
      const jsonFilename = service.generateFilename('export', 'json')
      const csvFilename = service.generateFilename('export', 'csv')

      expect(jsonFilename.endsWith('.json')).toBe(true)
      expect(csvFilename.endsWith('.csv')).toBe(true)
    })
  })

  describe('archiveLogs', () => {
    it('should not archive empty logs array', () => {
      const consoleSpy = vi.spyOn(console, 'warn')
      service.archiveLogs([], 'json')

      expect(consoleSpy).toHaveBeenCalledWith('No logs to archive')
    })

    it('should update stats after archiving', () => {
      const logs = createMockLogs(5)
      service.archiveLogs(logs, 'json')

      const stats = service.getArchiveStats()
      expect(stats.totalExports).toBe(1)
      expect(stats.totalLogsExported).toBe(5)
    })
  })

  describe('archiveByDateRange', () => {
    it('should archive logs within date range', () => {
      const now = Date.now()
      const logs = [
        createMockLog({ id: 'log-1', timestamp: new Date(now - 5000) }),
        createMockLog({ id: 'log-2', timestamp: new Date(now - 3000) }),
        createMockLog({ id: 'log-3', timestamp: new Date(now - 1000) })
      ]

      service.archiveByDateRange(
        logs,
        new Date(now - 4000),
        new Date(now - 2000),
        'json'
      )

      const stats = service.getArchiveStats()
      expect(stats.totalLogsExported).toBe(1)
    })

    it('should warn when no logs in range', () => {
      const consoleSpy = vi.spyOn(console, 'warn')
      const now = Date.now()
      const logs = [createMockLog({ timestamp: new Date(now) })]

      service.archiveByDateRange(
        logs,
        new Date(now - 5000),
        new Date(now - 4000),
        'json'
      )

      expect(consoleSpy).toHaveBeenCalledWith('No logs found in the specified date range')
    })
  })

  describe('archiveByCategory', () => {
    it('should archive logs by category', () => {
      const logs = [
        createMockLog({ category: 'SYSTEM' }),
        createMockLog({ category: 'EXECUTION' }),
        createMockLog({ category: 'SYSTEM' })
      ]

      service.archiveByCategory(logs, 'SYSTEM', 'json')

      const stats = service.getArchiveStats()
      expect(stats.totalLogsExported).toBe(2)
    })

    it('should warn when no logs for category', () => {
      const consoleSpy = vi.spyOn(console, 'warn')
      const logs = [createMockLog({ category: 'SYSTEM' })]

      service.archiveByCategory(logs, 'EXECUTION', 'json')

      expect(consoleSpy).toHaveBeenCalledWith('No logs found for category: EXECUTION')
    })
  })

  describe('archiveByLevel', () => {
    it('should archive logs by level', () => {
      const logs = [
        createMockLog({ level: 'ERROR' }),
        createMockLog({ level: 'INFO' }),
        createMockLog({ level: 'ERROR' }),
        createMockLog({ level: 'ERROR' })
      ]

      service.archiveByLevel(logs, 'ERROR', 'csv')

      const stats = service.getArchiveStats()
      expect(stats.totalLogsExported).toBe(3)
      expect(stats.exportsByFormat.csv).toBe(1)
    })

    it('should warn when no logs for level', () => {
      const consoleSpy = vi.spyOn(console, 'warn')
      const logs = [createMockLog({ level: 'INFO' })]

      service.archiveByLevel(logs, 'FATAL', 'json')

      expect(consoleSpy).toHaveBeenCalledWith('No logs found for level: FATAL')
    })
  })

  describe('downloadFile', () => {
    it('should create download link', () => {
      const mockLink = {
        href: '',
        download: '',
        style: { display: '' },
        click: vi.fn()
      }

      const originalCreateElement = document.createElement.bind(document)
      vi.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
        if (tagName === 'a') {
          return mockLink as any
        }
        return originalCreateElement(tagName)
      })

      vi.spyOn(document.body, 'appendChild').mockImplementation(() => mockLink as any)
      vi.spyOn(document.body, 'removeChild').mockImplementation(() => mockLink as any)

      service.downloadFile('test content', 'test.json', 'application/json')

      expect(mockLink.download).toBe('test.json')
      expect(mockLink.click).toHaveBeenCalled()
    })
  })
})

describe('logArchiveService singleton', () => {
  it('should be an instance of LogArchiveService', () => {
    expect(logArchiveService).toBeInstanceOf(LogArchiveService)
  })

  it('should have all required methods', () => {
    expect(typeof logArchiveService.exportToJson).toBe('function')
    expect(typeof logArchiveService.exportToCsv).toBe('function')
    expect(typeof logArchiveService.archiveLogs).toBe('function')
    expect(typeof logArchiveService.getArchiveStats).toBe('function')
    expect(typeof logArchiveService.previewExport).toBe('function')
  })
})
