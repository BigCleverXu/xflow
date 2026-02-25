import { useLogStore } from '@/stores/log'
import type { LogLevel, LogFilter, LogStats, LogEntryDetails, LogEntry, LogCategory } from '@/types/model/log'

export function useLogs() {
  const logStore = useLogStore()

  return {
    logs: logStore.logs,
    filteredLogs: logStore.filteredLogs,
    stats: logStore.stats as LogStats,
    filter: logStore.filter,

    addLog: logStore.addLog,
    info: logStore.info,
    warning: logStore.warning,
    error: logStore.error,
    debug: logStore.debug,
    fatal: logStore.fatal,

    system: logStore.system,
    execution: logStore.execution,
    performance: logStore.performance,
    audit: logStore.audit,
    logWithCategory: logStore.logWithCategory,

    setFilter: logStore.setFilter,
    setLevelFilter: logStore.setLevelFilter,
    setSearchFilter: logStore.setSearchFilter,
    setNodeIdFilter: logStore.setNodeIdFilter,
    setNodeTypeFilter: logStore.setNodeTypeFilter,
    setCategoryFilter: logStore.setCategoryFilter,
    setCategoriesFilter: logStore.setCategoriesFilter,
    setTimeRangeFilter: logStore.setTimeRangeFilter,
    setSourceFilter: logStore.setSourceFilter,
    setTraceIdFilter: logStore.setTraceIdFilter,
    clearFilter: logStore.clearFilter,

    clearLogs: logStore.clearLogs,

    updateConfig: logStore.updateConfig,
    resetConfig: logStore.resetConfig,
    getConfig: logStore.getConfig,

    exportLogs: logStore.exportLogs,

    categoryStats: logStore.categoryStats,

    getLogsByNodeId: logStore.getLogsByNodeId,
    getLogsByNodeType: logStore.getLogsByNodeType,
    getLogsByCategory: logStore.getLogsByCategory,
    getLogsByLevel: logStore.getLogsByLevel,
    getLogsByTimeRange: logStore.getLogsByTimeRange,
    searchLogs: logStore.searchLogs,

    formatTimestamp: logStore.formatTimestamp,

    flush: logStore.flush
  }
}

export type { LogLevel, LogFilter, LogStats, LogEntryDetails, LogEntry, LogCategory }
