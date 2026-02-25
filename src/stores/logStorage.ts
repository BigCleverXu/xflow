import type { LogEntry, LogFilter, LogLevel, LogCategory } from '@/types/model/log'
import { DEFAULT_LOG_CONFIG, type LogConfig } from '@/config/logConfig'

export interface LogStorageAdapter {
  add(log: LogEntry): Promise<void>
  get(id: string): Promise<LogEntry | undefined>
  getAll(): Promise<LogEntry[]>
  delete(id: string): Promise<void>
  clear(): Promise<void>
  count(): Promise<number>
  getByRange(start: Date, end: Date): Promise<LogEntry[]>
  filter(filter: LogFilter): Promise<LogEntry[]>
}

export interface LogRotationConfig {
  maxLogs: number
  retentionDays: number
}

const LOG_LEVEL_PRIORITY: Record<LogLevel, number> = {
  DEBUG: 0,
  INFO: 1,
  WARNING: 2,
  ERROR: 3,
  FATAL: 4
}

function matchesFilter(log: LogEntry, filter: LogFilter): boolean {
  if (filter.level && LOG_LEVEL_PRIORITY[log.level] < LOG_LEVEL_PRIORITY[filter.level]) {
    return false
  }

  if (filter.search) {
    const searchLower = filter.search.toLowerCase()
    const messageMatch = log.message.toLowerCase().includes(searchLower)
    const sourceMatch = log.source?.toLowerCase().includes(searchLower)
    if (!messageMatch && !sourceMatch) {
      return false
    }
  }

  if (filter.nodeId && log.details?.nodeId !== filter.nodeId) {
    return false
  }

  if (filter.nodeType && log.details?.nodeType !== filter.nodeType) {
    return false
  }

  if (filter.category && log.category !== filter.category) {
    return false
  }

  if (filter.categories && filter.categories.length > 0) {
    if (!log.category || !filter.categories.includes(log.category)) {
      return false
    }
  }

  if (filter.source && log.source !== filter.source) {
    return false
  }

  if (filter.traceId && log.traceId !== filter.traceId) {
    return false
  }

  if (filter.startTime && new Date(log.timestamp) < new Date(filter.startTime)) {
    return false
  }

  if (filter.endTime && new Date(log.timestamp) > new Date(filter.endTime)) {
    return false
  }

  return true
}

export class MemoryStorageAdapter implements LogStorageAdapter {
  private logs: Map<string, LogEntry> = new Map()
  private config: LogRotationConfig

  constructor(config: LogRotationConfig = { maxLogs: 500, retentionDays: 7 }) {
    this.config = config
  }

  async add(log: LogEntry): Promise<void> {
    this.logs.set(log.id, log)
    await this.rotate()
  }

  async get(id: string): Promise<LogEntry | undefined> {
    return this.logs.get(id)
  }

  async getAll(): Promise<LogEntry[]> {
    return Array.from(this.logs.values()).sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )
  }

  async delete(id: string): Promise<void> {
    this.logs.delete(id)
  }

  async clear(): Promise<void> {
    this.logs.clear()
  }

  async count(): Promise<number> {
    return this.logs.size
  }

  async getByRange(start: Date, end: Date): Promise<LogEntry[]> {
    const logs = await this.getAll()
    const startTime = new Date(start).getTime()
    const endTime = new Date(end).getTime()
    return logs.filter((log) => {
      const logTime = new Date(log.timestamp).getTime()
      return logTime >= startTime && logTime <= endTime
    })
  }

  async filter(filter: LogFilter): Promise<LogEntry[]> {
    const logs = await this.getAll()
    return logs.filter((log) => matchesFilter(log, filter))
  }

  private async rotate(): Promise<void> {
    if (this.logs.size <= this.config.maxLogs) {
      return
    }

    const logs = await this.getAll()
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - this.config.retentionDays)

    const toDelete: string[] = []
    for (const log of logs) {
      if (new Date(log.timestamp) < cutoffDate) {
        toDelete.push(log.id)
      }
    }

    if (this.logs.size - toDelete.length > this.config.maxLogs) {
      const remaining = logs.filter((l) => !toDelete.includes(l.id))
      const excess = remaining.length - this.config.maxLogs
      for (let i = 0; i < excess; i++) {
        toDelete.push(remaining[remaining.length - 1 - i].id)
      }
    }

    for (const id of toDelete) {
      this.logs.delete(id)
    }
  }

  updateConfig(config: Partial<LogRotationConfig>): void {
    this.config = { ...this.config, ...config }
  }
}

export class IndexedDBStorageAdapter implements LogStorageAdapter {
  private dbName: string
  private storeName: string
  private db: IDBDatabase | null = null
  private config: LogRotationConfig

  constructor(
    dbName = 'workflow-logs',
    storeName = 'logs',
    config: LogRotationConfig = { maxLogs: 10000, retentionDays: 7 }
  ) {
    this.dbName = dbName
    this.storeName = storeName
    this.config = config
  }

  private async getDB(): Promise<IDBDatabase> {
    if (this.db) {
      return this.db
    }

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, 1)

      request.onerror = () => {
        reject(new Error(`Failed to open IndexedDB: ${request.error?.message}`))
      }

      request.onsuccess = () => {
        this.db = request.result
        resolve(this.db)
      }

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result
        if (!db.objectStoreNames.contains(this.storeName)) {
          const store = db.createObjectStore(this.storeName, { keyPath: 'id' })
          store.createIndex('timestamp', 'timestamp', { unique: false })
          store.createIndex('level', 'level', { unique: false })
          store.createIndex('category', 'category', { unique: false })
          store.createIndex('traceId', 'traceId', { unique: false })
        }
      }
    })
  }

  async add(log: LogEntry): Promise<void> {
    const db = await this.getDB()
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([this.storeName], 'readwrite')
      const store = transaction.objectStore(this.storeName)

      const serializedLog = this.serializeLog(log)
      const request = store.add(serializedLog)

      request.onsuccess = () => {
        this.rotate()
        resolve()
      }

      request.onerror = () => {
        reject(new Error(`Failed to add log: ${request.error?.message}`))
      }
    })
  }

  async get(id: string): Promise<LogEntry | undefined> {
    const db = await this.getDB()
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([this.storeName], 'readonly')
      const store = transaction.objectStore(this.storeName)
      const request = store.get(id)

      request.onsuccess = () => {
        resolve(request.result ? this.deserializeLog(request.result) : undefined)
      }

      request.onerror = () => {
        reject(new Error(`Failed to get log: ${request.error?.message}`))
      }
    })
  }

  async getAll(): Promise<LogEntry[]> {
    const db = await this.getDB()
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([this.storeName], 'readonly')
      const store = transaction.objectStore(this.storeName)
      const index = store.index('timestamp')
      const request = index.openCursor(null, 'prev')

      const logs: LogEntry[] = []

      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest<IDBCursorWithValue>).result
        if (cursor) {
          logs.push(this.deserializeLog(cursor.value))
          cursor.continue()
        } else {
          resolve(logs)
        }
      }

      request.onerror = () => {
        reject(new Error(`Failed to get all logs: ${request.error?.message}`))
      }
    })
  }

  async delete(id: string): Promise<void> {
    const db = await this.getDB()
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([this.storeName], 'readwrite')
      const store = transaction.objectStore(this.storeName)
      const request = store.delete(id)

      request.onsuccess = () => resolve()
      request.onerror = () => {
        reject(new Error(`Failed to delete log: ${request.error?.message}`))
      }
    })
  }

  async clear(): Promise<void> {
    const db = await this.getDB()
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([this.storeName], 'readwrite')
      const store = transaction.objectStore(this.storeName)
      const request = store.clear()

      request.onsuccess = () => resolve()
      request.onerror = () => {
        reject(new Error(`Failed to clear logs: ${request.error?.message}`))
      }
    })
  }

  async count(): Promise<number> {
    const db = await this.getDB()
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([this.storeName], 'readonly')
      const store = transaction.objectStore(this.storeName)
      const request = store.count()

      request.onsuccess = () => resolve(request.result)
      request.onerror = () => {
        reject(new Error(`Failed to count logs: ${request.error?.message}`))
      }
    })
  }

  async getByRange(start: Date, end: Date): Promise<LogEntry[]> {
    const db = await this.getDB()
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([this.storeName], 'readonly')
      const store = transaction.objectStore(this.storeName)
      const index = store.index('timestamp')

      const range = IDBKeyRange.bound(start.toISOString(), end.toISOString())
      const request = index.openCursor(range, 'prev')

      const logs: LogEntry[] = []

      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest<IDBCursorWithValue>).result
        if (cursor) {
          logs.push(this.deserializeLog(cursor.value))
          cursor.continue()
        } else {
          resolve(logs)
        }
      }

      request.onerror = () => {
        reject(new Error(`Failed to get logs by range: ${request.error?.message}`))
      }
    })
  }

  async filter(filter: LogFilter): Promise<LogEntry[]> {
    const logs = await this.getAll()
    return logs.filter((log) => matchesFilter(log, filter))
  }

  private serializeLog(log: LogEntry): any {
    return {
      ...log,
      timestamp:
        log.timestamp instanceof Date ? log.timestamp.toISOString() : log.timestamp
    }
  }

  private deserializeLog(data: any): LogEntry {
    return {
      ...data,
      timestamp: new Date(data.timestamp)
    }
  }

  private async rotate(): Promise<void> {
    const count = await this.count()
    if (count <= this.config.maxLogs) {
      return
    }

    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - this.config.retentionDays)

    const db = await this.getDB()
    const transaction = db.transaction([this.storeName], 'readwrite')
    const store = transaction.objectStore(this.storeName)
    const index = store.index('timestamp')

    const range = IDBKeyRange.upperBound(cutoffDate.toISOString())
    const request = index.openCursor(range)

    request.onsuccess = (event) => {
      const cursor = (event.target as IDBRequest<IDBCursorWithValue>).result
      if (cursor) {
        cursor.delete()
        cursor.continue()
      }
    }
  }

  updateConfig(config: Partial<LogRotationConfig>): void {
    this.config = { ...this.config, ...config }
  }

  async close(): Promise<void> {
    if (this.db) {
      this.db.close()
      this.db = null
    }
  }
}

export class HybridStorageAdapter implements LogStorageAdapter {
  private memoryAdapter: MemoryStorageAdapter
  private indexedDBAdapter: IndexedDBStorageAdapter | null = null
  private config: LogConfig
  private writeQueue: LogEntry[] = []
  private flushTimer: ReturnType<typeof setInterval> | null = null
  private isFlushing = false

  constructor(config: LogConfig = DEFAULT_LOG_CONFIG) {
    this.config = config
    this.memoryAdapter = new MemoryStorageAdapter({
      maxLogs: config.maxMemoryLogs,
      retentionDays: config.retentionDays
    })

    if (config.enablePersistence && typeof indexedDB !== 'undefined') {
      this.indexedDBAdapter = new IndexedDBStorageAdapter(
        'workflow-logs',
        'logs',
        {
          maxLogs: config.maxPersistedLogs,
          retentionDays: config.retentionDays
        }
      )
      this.startFlushTimer()
    }
  }

  async add(log: LogEntry): Promise<void> {
    await this.memoryAdapter.add(log)

    if (this.indexedDBAdapter) {
      this.writeQueue.push(log)
      if (this.writeQueue.length >= this.config.batchSize) {
        await this.flush()
      }
    }
  }

  async get(id: string): Promise<LogEntry | undefined> {
    const log = await this.memoryAdapter.get(id)
    if (log) {
      return log
    }

    if (this.indexedDBAdapter) {
      return this.indexedDBAdapter.get(id)
    }

    return undefined
  }

  async getAll(): Promise<LogEntry[]> {
    const memoryLogs = await this.memoryAdapter.getAll()

    if (!this.indexedDBAdapter) {
      return memoryLogs
    }

    const persistedLogs = await this.indexedDBAdapter.getAll()
    const memoryIds = new Set(memoryLogs.map((l) => l.id))
    const uniquePersistedLogs = persistedLogs.filter((l) => !memoryIds.has(l.id))

    return [...memoryLogs, ...uniquePersistedLogs].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )
  }

  async delete(id: string): Promise<void> {
    await this.memoryAdapter.delete(id)
    if (this.indexedDBAdapter) {
      await this.indexedDBAdapter.delete(id)
    }
  }

  async clear(): Promise<void> {
    await this.memoryAdapter.clear()
    if (this.indexedDBAdapter) {
      await this.indexedDBAdapter.clear()
    }
    this.writeQueue = []
  }

  async count(): Promise<number> {
    const memoryCount = await this.memoryAdapter.count()
    if (!this.indexedDBAdapter) {
      return memoryCount
    }

    const persistedCount = await this.indexedDBAdapter.count()
    return Math.max(memoryCount, persistedCount)
  }

  async getByRange(start: Date, end: Date): Promise<LogEntry[]> {
    const memoryLogs = await this.memoryAdapter.getByRange(start, end)

    if (!this.indexedDBAdapter) {
      return memoryLogs
    }

    const persistedLogs = await this.indexedDBAdapter.getByRange(start, end)
    const memoryIds = new Set(memoryLogs.map((l) => l.id))
    const uniquePersistedLogs = persistedLogs.filter((l) => !memoryIds.has(l.id))

    return [...memoryLogs, ...uniquePersistedLogs].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )
  }

  async filter(filter: LogFilter): Promise<LogEntry[]> {
    const logs = await this.getAll()
    return logs.filter((log) => matchesFilter(log, filter))
  }

  private startFlushTimer(): void {
    if (this.flushTimer) {
      clearInterval(this.flushTimer)
    }

    this.flushTimer = setInterval(() => {
      this.flush()
    }, this.config.flushInterval)
  }

  async flush(): Promise<void> {
    if (this.isFlushing || !this.indexedDBAdapter || this.writeQueue.length === 0) {
      return
    }

    this.isFlushing = true
    const logsToFlush = [...this.writeQueue]
    this.writeQueue = []

    try {
      for (const log of logsToFlush) {
        await this.indexedDBAdapter.add(log)
      }
    } catch (error) {
      console.error('Failed to flush logs to IndexedDB:', error)
      this.writeQueue = [...logsToFlush, ...this.writeQueue]
    } finally {
      this.isFlushing = false
    }
  }

  updateConfig(config: Partial<LogConfig>): void {
    this.config = { ...this.config, ...config }
    this.memoryAdapter.updateConfig({
      maxLogs: this.config.maxMemoryLogs,
      retentionDays: this.config.retentionDays
    })
    this.indexedDBAdapter?.updateConfig({
      maxLogs: this.config.maxPersistedLogs,
      retentionDays: this.config.retentionDays
    })

    if (this.flushTimer) {
      clearInterval(this.flushTimer)
      this.flushTimer = null
    }

    if (this.config.enablePersistence && this.indexedDBAdapter) {
      this.startFlushTimer()
    }
  }

  async destroy(): Promise<void> {
    if (this.flushTimer) {
      clearInterval(this.flushTimer)
      this.flushTimer = null
    }

    await this.flush()

    if (this.indexedDBAdapter) {
      await this.indexedDBAdapter.close()
    }
  }
}

export const createLogStorage = (config?: LogConfig): LogStorageAdapter => {
  const finalConfig = config ?? DEFAULT_LOG_CONFIG
  return new HybridStorageAdapter(finalConfig)
}

export const defaultLogStorage = createLogStorage()

export type { LogStorageAdapter as LogStorageAdapterType }
