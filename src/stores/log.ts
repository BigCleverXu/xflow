import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { LogEntry, LogLevel, LogFilter, LogStats, LogEntryDetails, LogCategory } from '@/types/model/log'
import { HybridStorageAdapter, createLogStorage } from '@/stores/logStorage'
import { logConfigManager, DEFAULT_LOG_CONFIG, type LogConfig } from '@/config/logConfig'

const LOG_LEVEL_PRIORITY: Record<LogLevel, number> = {
  DEBUG: 0,
  INFO: 1,
  WARNING: 2,
  ERROR: 3,
  FATAL: 4
}

interface WriteQueueItem {
  level: LogLevel
  message: string
  details?: LogEntryDetails
  category?: LogCategory
  source?: string
  traceId?: string
  tags?: string[]
  metadata?: Record<string, any>
}

export const useLogStore = defineStore('log', () => {
  const logs = ref<LogEntry[]>([])
  const filter = ref<LogFilter>({})
  const config = ref<LogConfig>(logConfigManager.getConfig())
  
  let storageAdapter: HybridStorageAdapter | null = null
  let writeQueue: WriteQueueItem[] = []
  let flushTimer: ReturnType<typeof setInterval> | null = null
  let isFlushing = false
  let isInitialized = false

  const initializeStorage = async () => {
    if (isInitialized) return
    
    storageAdapter = createLogStorage(config.value) as HybridStorageAdapter
    
    const storedLogs = await storageAdapter.getAll()
    logs.value = storedLogs
    
    startFlushTimer()
    isInitialized = true
  }

  const startFlushTimer = () => {
    if (flushTimer) {
      clearInterval(flushTimer)
    }
    
    flushTimer = setInterval(() => {
      flushWriteQueue()
    }, config.value.flushInterval)
  }

  const flushWriteQueue = async () => {
    if (isFlushing || writeQueue.length === 0 || !storageAdapter) return
    
    isFlushing = true
    const itemsToFlush = [...writeQueue]
    writeQueue = []
    
    try {
      for (const item of itemsToFlush) {
        const entry: LogEntry = {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          timestamp: new Date(),
          level: item.level,
          message: item.message,
          details: item.details,
          category: item.category,
          source: item.source,
          traceId: item.traceId,
          tags: item.tags,
          metadata: item.metadata
        }
        
        await storageAdapter.add(entry)
        
        const exists = logs.value.some(l => l.id === entry.id)
        if (!exists) {
          logs.value.unshift(entry)
        }
      }
      
      await rotateLogs()
    } catch (error) {
      console.error('Failed to flush log write queue:', error)
      writeQueue = [...itemsToFlush, ...writeQueue]
    } finally {
      isFlushing = false
    }
  }

  const rotateLogs = async () => {
    const maxLogs = config.value.maxMemoryLogs
    
    if (logs.value.length > maxLogs) {
      const cutoffDate = new Date()
      cutoffDate.setDate(cutoffDate.getDate() - config.value.retentionDays)
      
      logs.value = logs.value.filter(log => {
        const logTime = new Date(log.timestamp)
        return logTime >= cutoffDate
      })
      
      if (logs.value.length > maxLogs) {
        logs.value = logs.value.slice(0, maxLogs)
      }
    }
  }

  const shouldLog = (level: LogLevel): boolean => {
    const minPriority = LOG_LEVEL_PRIORITY[config.value.minLevel]
    const levelPriority = LOG_LEVEL_PRIORITY[level]
    return levelPriority >= minPriority
  }

  const addLog = async (
    level: LogLevel,
    message: string,
    details?: LogEntryDetails,
    options?: {
      category?: LogCategory
      source?: string
      traceId?: string
      tags?: string[]
      metadata?: Record<string, any>
    }
  ) => {
    if (!shouldLog(level)) return

    const item: WriteQueueItem = {
      level,
      message,
      details,
      category: options?.category,
      source: options?.source,
      traceId: options?.traceId,
      tags: options?.tags,
      metadata: options?.metadata
    }
    
    writeQueue.push(item)
    
    if (writeQueue.length >= config.value.batchSize) {
      await flushWriteQueue()
    }
  }

  const debug = (message: string, details?: LogEntryDetails) => {
    addLog('DEBUG', message, details)
  }

  const info = (message: string, details?: LogEntryDetails) => {
    addLog('INFO', message, details)
  }

  const warning = (message: string, details?: LogEntryDetails) => {
    addLog('WARNING', message, details)
  }

  const error = (message: string, details?: LogEntryDetails) => {
    addLog('ERROR', message, details)
  }

  const fatal = (message: string, details?: LogEntryDetails) => {
    addLog('FATAL', message, details)
  }

  const logWithCategory = (
    level: LogLevel,
    message: string,
    category: LogCategory,
    details?: LogEntryDetails,
    options?: {
      source?: string
      traceId?: string
      tags?: string[]
      metadata?: Record<string, any>
    }
  ) => {
    addLog(level, message, details, { ...options, category })
  }

  const system = (level: LogLevel, message: string, details?: LogEntryDetails) => {
    logWithCategory(level, message, 'SYSTEM', details)
  }

  const execution = (level: LogLevel, message: string, details?: LogEntryDetails) => {
    logWithCategory(level, message, 'EXECUTION', details)
  }

  const performance = (level: LogLevel, message: string, details?: LogEntryDetails) => {
    if (!config.value.enablePerformanceLog) return
    logWithCategory(level, message, 'PERFORMANCE', details)
  }

  const audit = (level: LogLevel, message: string, details?: LogEntryDetails) => {
    logWithCategory(level, message, 'AUDIT', details)
  }

  const clearLogs = async () => {
    logs.value = []
    writeQueue = []
    if (storageAdapter) {
      await storageAdapter.clear()
    }
  }

  const filteredLogs = computed(() => {
    let result = logs.value

    if (filter.value.level) {
      const minPriority = LOG_LEVEL_PRIORITY[filter.value.level]
      result = result.filter(log => LOG_LEVEL_PRIORITY[log.level] >= minPriority)
    }

    if (filter.value.category) {
      result = result.filter(log => log.category === filter.value.category)
    }

    if (filter.value.categories && filter.value.categories.length > 0) {
      result = result.filter(log => log.category && filter.value.categories!.includes(log.category))
    }

    if (filter.value.search) {
      const searchLower = filter.value.search.toLowerCase()
      result = result.filter(log => {
        const messageMatch = log.message.toLowerCase().includes(searchLower)
        const levelMatch = log.level.toLowerCase().includes(searchLower)
        const sourceMatch = log.source?.toLowerCase().includes(searchLower)
        return messageMatch || levelMatch || sourceMatch
      })
    }

    if (filter.value.nodeId) {
      result = result.filter(log => log.details?.nodeId === filter.value.nodeId)
    }

    if (filter.value.nodeType) {
      result = result.filter(log => log.details?.nodeType === filter.value.nodeType)
    }

    if (filter.value.source) {
      result = result.filter(log => log.source === filter.value.source)
    }

    if (filter.value.traceId) {
      result = result.filter(log => log.traceId === filter.value.traceId)
    }

    if (filter.value.startTime) {
      const startTime = new Date(filter.value.startTime)
      result = result.filter(log => new Date(log.timestamp) >= startTime)
    }

    if (filter.value.endTime) {
      const endTime = new Date(filter.value.endTime)
      result = result.filter(log => new Date(log.timestamp) <= endTime)
    }

    return result
  })

  const stats = computed<LogStats>(() => ({
    total: logs.value.length,
    debug: logs.value.filter(log => log.level === 'DEBUG').length,
    info: logs.value.filter(log => log.level === 'INFO').length,
    warning: logs.value.filter(log => log.level === 'WARNING').length,
    error: logs.value.filter(log => log.level === 'ERROR').length,
    fatal: logs.value.filter(log => log.level === 'FATAL').length
  }))

  const categoryStats = computed(() => ({
    system: logs.value.filter(log => log.category === 'SYSTEM').length,
    execution: logs.value.filter(log => log.category === 'EXECUTION').length,
    performance: logs.value.filter(log => log.category === 'PERFORMANCE').length,
    audit: logs.value.filter(log => log.category === 'AUDIT').length,
    uncategorized: logs.value.filter(log => !log.category).length
  }))

  const setFilter = (newFilter: LogFilter) => {
    filter.value = newFilter
  }

  const setLevelFilter = (level?: LogLevel) => {
    filter.value.level = level
  }

  const setSearchFilter = (search?: string) => {
    filter.value.search = search
  }

  const setNodeIdFilter = (nodeId?: string) => {
    filter.value.nodeId = nodeId
  }

  const setNodeTypeFilter = (nodeType?: string) => {
    filter.value.nodeType = nodeType
  }

  const setCategoryFilter = (category?: LogCategory) => {
    filter.value.category = category
  }

  const setCategoriesFilter = (categories?: LogCategory[]) => {
    filter.value.categories = categories
  }

  const setTimeRangeFilter = (startTime?: Date, endTime?: Date) => {
    filter.value.startTime = startTime
    filter.value.endTime = endTime
  }

  const setSourceFilter = (source?: string) => {
    filter.value.source = source
  }

  const setTraceIdFilter = (traceId?: string) => {
    filter.value.traceId = traceId
  }

  const clearFilter = () => {
    filter.value = {}
  }

  const updateConfig = (newConfig: Partial<LogConfig>) => {
    config.value = { ...config.value, ...newConfig }
    logConfigManager.setConfig(newConfig)
    
    if (storageAdapter) {
      storageAdapter.updateConfig(config.value)
    }
    
    if (newConfig.flushInterval) {
      startFlushTimer()
    }
  }

  const resetConfig = () => {
    config.value = { ...DEFAULT_LOG_CONFIG }
    logConfigManager.resetConfig()
    
    if (storageAdapter) {
      storageAdapter.updateConfig(config.value)
    }
    
    startFlushTimer()
  }

  const getConfig = (): LogConfig => {
    return { ...config.value }
  }

  const formatTimestamp = (date: Date): string => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    const seconds = String(date.getSeconds()).padStart(2, '0')
    const milliseconds = String(date.getMilliseconds()).padStart(3, '0')

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}.${milliseconds}`
  }

  const getLogsByNodeId = (nodeId: string): LogEntry[] => {
    return logs.value.filter(log => log.details?.nodeId === nodeId)
  }

  const getLogsByNodeType = (nodeType: string): LogEntry[] => {
    return logs.value.filter(log => log.details?.nodeType === nodeType)
  }

  const getLogsByCategory = (category: LogCategory): LogEntry[] => {
    return logs.value.filter(log => log.category === category)
  }

  const getLogsByLevel = (level: LogLevel): LogEntry[] => {
    return logs.value.filter(log => log.level === level)
  }

  const getLogsByTimeRange = (startTime: Date, endTime: Date): LogEntry[] => {
    return logs.value.filter(log => {
      const logTime = new Date(log.timestamp)
      return logTime >= startTime && logTime <= endTime
    })
  }

  const searchLogs = (keyword: string): LogEntry[] => {
    const keywordLower = keyword.toLowerCase()
    return logs.value.filter(log => {
      return (
        log.message.toLowerCase().includes(keywordLower) ||
        log.source?.toLowerCase().includes(keywordLower) ||
        log.traceId?.toLowerCase().includes(keywordLower) ||
        log.tags?.some(tag => tag.toLowerCase().includes(keywordLower))
      )
    })
  }

  const exportLogs = (format: 'json' | 'csv' = 'json'): string => {
    if (format === 'json') {
      return JSON.stringify(logs.value, null, 2)
    }
    
    const headers = ['id', 'timestamp', 'level', 'category', 'message', 'source', 'traceId']
    const rows = logs.value.map(log => 
      headers.map(h => {
        const value = log[h as keyof LogEntry]
        if (value instanceof Date) return value.toISOString()
        if (typeof value === 'string') return `"${value.replace(/"/g, '""')}"`
        return value ?? ''
      }).join(',')
    )
    
    return [headers.join(','), ...rows].join('\n')
  }

  const flush = async () => {
    await flushWriteQueue()
  }

  const $reset = async () => {
    await clearLogs()
    filter.value = {}
    config.value = logConfigManager.getConfig()
  }

  const destroy = async () => {
    if (flushTimer) {
      clearInterval(flushTimer)
      flushTimer = null
    }
    
    await flushWriteQueue()
    
    if (storageAdapter) {
      await storageAdapter.destroy()
      storageAdapter = null
    }
    
    isInitialized = false
  }

  initializeStorage()

  return {
    logs,
    filter,
    config,
    filteredLogs,
    stats,
    categoryStats,
    addLog,
    debug,
    info,
    warning,
    error,
    fatal,
    logWithCategory,
    system,
    execution,
    performance,
    audit,
    clearLogs,
    setFilter,
    setLevelFilter,
    setSearchFilter,
    setNodeIdFilter,
    setNodeTypeFilter,
    setCategoryFilter,
    setCategoriesFilter,
    setTimeRangeFilter,
    setSourceFilter,
    setTraceIdFilter,
    clearFilter,
    updateConfig,
    resetConfig,
    getConfig,
    formatTimestamp,
    getLogsByNodeId,
    getLogsByNodeType,
    getLogsByCategory,
    getLogsByLevel,
    getLogsByTimeRange,
    searchLogs,
    exportLogs,
    flush,
    $reset,
    destroy
  }
}, {
  persist: {
    key: 'flow-logs',
    storage: sessionStorage,
    pick: ['logs'],
    serializer: {
      serialize: (value) => JSON.stringify(value),
      deserialize: (value) => {
        const data = JSON.parse(value)
        if (data.logs) {
          data.logs = data.logs.map((log: any) => ({
            ...log,
            timestamp: new Date(log.timestamp)
          }))
        }
        return data
      }
    }
  }
})
