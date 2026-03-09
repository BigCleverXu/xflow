import type { LogEntry, LogFilter, LogLevel, LogCategory } from '@/types/model/log'
import { parse, toDate, isBefore, isAfter, subtract, toMillis } from '@/utils/dateUtils'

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

  if (filter.startTime && isBefore(parse(log.timestamp), parse(filter.startTime))) {
    return false
  }

  if (filter.endTime && isAfter(parse(log.timestamp), parse(filter.endTime))) {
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
    return Array.from(this.logs.values()).sort((a, b) => toMillis(parse(b.timestamp)) - toMillis(parse(a.timestamp)))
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
    const startTime = toMillis(start)
    const endTime = toMillis(end)
    return logs.filter(log => {
      const logTime = toMillis(parse(log.timestamp))
      return logTime >= startTime && logTime <= endTime
    })
  }

  async filter(filter: LogFilter): Promise<LogEntry[]> {
    const logs = await this.getAll()
    return logs.filter(log => matchesFilter(log, filter))
  }

  private async rotate(): Promise<void> {
    if (this.logs.size <= this.config.maxLogs) {
      return
    }

    const logs = await this.getAll()
    const cutoffDate = subtract(toDate(), this.config.retentionDays, 'day')

    const toDelete: string[] = []
    for (const log of logs) {
      if (isBefore(parse(log.timestamp), cutoffDate)) {
        toDelete.push(log.id)
      }
    }

    if (this.logs.size - toDelete.length > this.config.maxLogs) {
      const remaining = logs.filter(l => !toDelete.includes(l.id))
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
