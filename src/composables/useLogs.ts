import { useLogStore } from '@/stores/log'
import type { LogLevel, LogFilter, LogStats, LogEntryDetails, LogEntry } from '@/types/model/log'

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
    clearLogs: logStore.clearLogs,
    setFilter: logStore.setFilter,
    setLevelFilter: logStore.setLevelFilter,
    setSearchFilter: logStore.setSearchFilter,
    setNodeIdFilter: logStore.setNodeIdFilter,
    setNodeTypeFilter: logStore.setNodeTypeFilter,
    formatTimestamp: logStore.formatTimestamp,
    getLogsByNodeId: logStore.getLogsByNodeId,
    getLogsByNodeType: logStore.getLogsByNodeType
  }
}

export type { LogLevel, LogFilter, LogStats, LogEntryDetails, LogEntry }
