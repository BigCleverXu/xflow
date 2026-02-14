import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { LogEntry, LogLevel, LogFilter, LogStats, LogEntryDetails } from '@/types/model/log'

export const useLogStore = defineStore('log', () => {
  const logs = ref<LogEntry[]>([])
  const filter = ref<LogFilter>({})

  const addLog = (level: LogLevel, message: string, details?: LogEntryDetails) => {
    const entry: LogEntry = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      timestamp: new Date(),
      level,
      message,
      details
    }
    logs.value.unshift(entry)

    if (logs.value.length > 1000) {
      logs.value = logs.value.slice(0, 1000)
    }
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

  const debug = (message: string, details?: LogEntryDetails) => {
    addLog('DEBUG', message, details)
  }

  const clearLogs = () => {
    logs.value = []
  }

  const filteredLogs = computed(() => {
    let result = logs.value

    if (filter.value.level) {
      result = result.filter(log => log.level === filter.value.level)
    }

    if (filter.value.search) {
      const searchLower = filter.value.search.toLowerCase()
      result = result.filter(log => log.message.toLowerCase().includes(searchLower) || log.level.toLowerCase().includes(searchLower))
    }

    if (filter.value.nodeId) {
      result = result.filter(log => log.details?.nodeId === filter.value.nodeId)
    }

    if (filter.value.nodeType) {
      result = result.filter(log => log.details?.nodeType === filter.value.nodeType)
    }

    return result
  })

  const stats = computed<LogStats>(() => ({
    total: logs.value.length,
    info: logs.value.filter(log => log.level === 'INFO').length,
    warning: logs.value.filter(log => log.level === 'WARNING').length,
    error: logs.value.filter(log => log.level === 'ERROR').length,
    debug: logs.value.filter(log => log.level === 'DEBUG').length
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

  const $reset = () => {
    logs.value = []
    filter.value = {}
  }

  return {
    logs,
    filter,
    filteredLogs,
    stats,
    addLog,
    info,
    warning,
    error,
    debug,
    clearLogs,
    setFilter,
    setLevelFilter,
    setSearchFilter,
    setNodeIdFilter,
    setNodeTypeFilter,
    formatTimestamp,
    getLogsByNodeId,
    getLogsByNodeType,
    $reset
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
