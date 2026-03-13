import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  LogEntry,
  LogLevel,
  LogFilter,
  LogStats,
  LogEntryDetails,
  LogCategory,
} from '@/types/model/log'
import {
  toDate,
  toMillis,
  subtract,
  isBefore,
  isAfter,
  parse,
  format,
  toTimestamp17,
} from '@/utils/dateUtils'
import {
  getLogsByExecution,
  getLogsByTraceId,
  getLogsByInstanceId,
} from '@/api/log'

const LOG_LEVEL_PRIORITY: Record<LogLevel, number> = {
  DEBUG: 0,
  INFO: 1,
  WARNING: 2,
  ERROR: 3,
  FATAL: 4,
}

export const useLogStore = defineStore('log', () => {
  const logs = ref<LogEntry[]>([])
  const filter = ref<LogFilter>({})
  const loading = ref(false)
  const errorMessage = ref<string | null>(null)
  const pagination = ref({
    page: 1,
    limit: 20,
    total: 0,
  })

  const currentInstanceId = ref<string | null>(null)

  const fetchLogs = async (executionId: string) => {
    loading.value = true
    errorMessage.value = null
    try {
      const response = await getLogsByExecution(executionId)
      if (response.code === 0 || response.code === 200) {
        logs.value = response.data.map((log) => ({
          ...log,
          timestamp: toTimestamp17(log.timestamp),
        }))
      } else {
        errorMessage.value = response.message || 'Failed to fetch logs'
      }
    } catch (err) {
      errorMessage.value =
        err instanceof Error ? err.message : 'Failed to fetch logs'
      console.error('Failed to fetch logs:', err)
    } finally {
      loading.value = false
    }
  }

  const fetchLogsByTraceId = async (traceId: string) => {
    loading.value = true
    errorMessage.value = null
    try {
      const response = await getLogsByTraceId(traceId)
      if (response.code === 0 || response.code === 200) {
        logs.value = response.data.map((log) => ({
          ...log,
          timestamp: toTimestamp17(log.timestamp),
        }))
      } else {
        errorMessage.value =
          response.message || 'Failed to fetch logs by trace ID'
      }
    } catch (err) {
      errorMessage.value =
        err instanceof Error ? err.message : 'Failed to fetch logs by trace ID'
      console.error('Failed to fetch logs by trace ID:', err)
    } finally {
      loading.value = false
    }
  }

  const fetchLogsByInstanceId = async (
    instanceId: string,
    options?: {
      page?: number
      limit?: number
      logLevel?: LogLevel
      category?: LogCategory
      startTime?: string
      endTime?: string
      search?: string
    },
  ) => {
    currentInstanceId.value = instanceId
    loading.value = true
    errorMessage.value = null
    try {
      const response = await getLogsByInstanceId(instanceId, {
        page: options?.page ?? 1,
        limit: options?.limit ?? 20,
        logLevel: options?.logLevel,
        category: options?.category,
        startTime: options?.startTime,
        endTime: options?.endTime,
        search: options?.search,
      })
      if (response.code === 0 || response.code === 200) {
        logs.value = response.data.items.map((log: any) => ({
          id: log.id,
          timestamp: toTimestamp17(log.logTime),
          level: log.logLevel,
          message: log.message,
          category: log.category,
          source: log.source,
          traceId: log.traceId,
          tags: log.tags,
          executionTime: log.executionTime,
          details: log.metadata
            ? {
                nodeId: log.nodeId,
                nodeType: log.nodeType,
                ...log.metadata,
              }
            : undefined,
          metadata: log.metadata,
        }))
        pagination.value = {
          page: response.data.page,
          limit: response.data.limit,
          total: response.data.total,
        }
      } else {
        errorMessage.value =
          response.message || 'Failed to fetch logs by instance ID'
      }
    } catch (err) {
      errorMessage.value =
        err instanceof Error
          ? err.message
          : 'Failed to fetch logs by instance ID'
      console.error('Failed to fetch logs by instance ID:', err)
    } finally {
      loading.value = false
    }
  }

  const applyFilters = async () => {
    if (!currentInstanceId.value) {
      console.warn('No current instance ID available for applying filters')
      return
    }
    await fetchLogsByInstanceId(currentInstanceId.value, {
      page: pagination.value.page,
      limit: pagination.value.limit,
      logLevel: filter.value.level,
      category: filter.value.category,
      startTime: filter.value.startTime,
      endTime: filter.value.endTime,
      search: filter.value.search,
    })
  }

  const refreshLogs = async () => {
    if (filter.value.traceId) {
      await fetchLogsByTraceId(filter.value.traceId)
    } else {
      console.warn('No traceId available for refresh')
    }
  }

  const filteredLogs = computed(() => {
    let result = logs.value

    if (filter.value.level) {
      const minPriority = LOG_LEVEL_PRIORITY[filter.value.level]
      result = result.filter(
        (log) => LOG_LEVEL_PRIORITY[log.level] >= minPriority,
      )
    }

    if (filter.value.category) {
      result = result.filter((log) => log.category === filter.value.category)
    }

    if (filter.value.categories && filter.value.categories.length > 0) {
      result = result.filter(
        (log) =>
          log.category && filter.value.categories!.includes(log.category),
      )
    }

    if (filter.value.search) {
      const searchLower = filter.value.search.toLowerCase()
      result = result.filter((log) => {
        const messageMatch = log.message.toLowerCase().includes(searchLower)
        const levelMatch = log.level.toLowerCase().includes(searchLower)
        const sourceMatch = log.source?.toLowerCase().includes(searchLower)
        return messageMatch || levelMatch || sourceMatch
      })
    }

    if (filter.value.nodeId) {
      result = result.filter(
        (log) => log.details?.nodeId === filter.value.nodeId,
      )
    }

    if (filter.value.nodeType) {
      result = result.filter(
        (log) => log.details?.nodeType === filter.value.nodeType,
      )
    }

    if (filter.value.source) {
      result = result.filter((log) => log.source === filter.value.source)
    }

    if (filter.value.traceId) {
      result = result.filter((log) => log.traceId === filter.value.traceId)
    }

    if (filter.value.startTime) {
      const startTime = parse(filter.value.startTime)
      result = result.filter(
        (log) => !isBefore(parse(log.timestamp), startTime),
      )
    }

    if (filter.value.endTime) {
      const endTime = parse(filter.value.endTime)
      result = result.filter((log) => !isAfter(parse(log.timestamp), endTime))
    }

    return result
  })

  const stats = computed<LogStats>(() => ({
    total: logs.value.length,
    debug: logs.value.filter((log) => log.level === 'DEBUG').length,
    info: logs.value.filter((log) => log.level === 'INFO').length,
    warning: logs.value.filter((log) => log.level === 'WARNING').length,
    error: logs.value.filter((log) => log.level === 'ERROR').length,
    fatal: logs.value.filter((log) => log.level === 'FATAL').length,
  }))

  const categoryStats = computed(() => ({
    system: logs.value.filter((log) => log.category === 'SYSTEM').length,
    execution: logs.value.filter((log) => log.category === 'EXECUTION').length,
    uncategorized: logs.value.filter((log) => !log.category).length,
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

  const setTimeRangeFilter = (startTime?: string, endTime?: string) => {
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

  const formatTimestamp = (date: Date): string => {
    return format(date, 'YYYY-MM-DD HH:mm:ss.SSS')
  }

  const getLogsByNodeId = (nodeId: string): LogEntry[] => {
    return logs.value.filter((log) => log.details?.nodeId === nodeId)
  }

  const getLogsByNodeType = (nodeType: string): LogEntry[] => {
    return logs.value.filter((log) => log.details?.nodeType === nodeType)
  }

  const getLogsByCategory = (category: LogCategory): LogEntry[] => {
    return logs.value.filter((log) => log.category === category)
  }

  const $reset = async () => {
    logs.value = []
    filter.value = {}
    errorMessage.value = null
    loading.value = false
  }

  return {
    logs,
    filter,
    loading,
    errorMessage,
    pagination,
    currentInstanceId,
    filteredLogs,
    stats,
    categoryStats,
    fetchLogs,
    fetchLogsByTraceId,
    fetchLogsByInstanceId,
    applyFilters,
    refreshLogs,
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
    formatTimestamp,
    getLogsByNodeId,
    getLogsByNodeType,
    getLogsByCategory,
    $reset,
  }
})
