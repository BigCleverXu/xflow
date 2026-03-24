import { ref, computed } from 'vue'
import type {
  LogLevel,
  WorkflowExecution,
  WorkflowExecutionLog,
} from '@/types/api/index'
import { workflowExecutionApi } from '@/api/workflow-execution'
import { listAllExecutionLogs } from '@/api/workflow-execution-log'
import { LOG_LEVEL_CONFIG } from '@/constants/logLevels'
import { formatTimestamp17 } from '@/utils/dateUtils'
import { toast } from 'vue-sonner'

export interface UseExecutionDetailOptions {
  executionId: string
}

export function useExecutionDetail(options: UseExecutionDetailOptions) {
  const { executionId } = options

  const execution = ref<WorkflowExecution | null>(null)
  const logs = ref<WorkflowExecutionLog[]>([])
  const loading = ref(false)
  const logsLoading = ref(false)
  const levelFilter = ref<LogLevel | 'all'>('all')

  const VIRTUAL_SCROLL_THRESHOLD = 100
  const ROW_HEIGHT = 49

  const levelOptions: { value: LogLevel | 'all'; label: string }[] = [
    { value: 'all', label: '全部级别' },
    { value: 'DEBUG', label: '调试' },
    { value: 'INFO', label: '信息' },
    { value: 'WARNING', label: '警告' },
    { value: 'ERROR', label: '错误' },
    { value: 'FATAL', label: '致命' },
  ]

  const levelColorClass: Record<LogLevel, string> = {
    DEBUG: `${LOG_LEVEL_CONFIG.DEBUG.colorClass} ${LOG_LEVEL_CONFIG.DEBUG.bgClass} border-gray-200`,
    INFO: `${LOG_LEVEL_CONFIG.INFO.colorClass} ${LOG_LEVEL_CONFIG.INFO.bgClass} border-blue-200`,
    WARNING: `${LOG_LEVEL_CONFIG.WARNING.colorClass} ${LOG_LEVEL_CONFIG.WARNING.bgClass} border-yellow-200`,
    ERROR: `${LOG_LEVEL_CONFIG.ERROR.colorClass} ${LOG_LEVEL_CONFIG.ERROR.bgClass} border-red-200`,
    FATAL: 'text-purple-600 bg-purple-100 border-purple-200',
  }

  const filteredLogs = computed(() => {
    if (levelFilter.value === 'all') {
      return logs.value
    }
    return logs.value.filter((log) => log.logLevel === levelFilter.value)
  })

  const useVirtualScroll = computed(
    () => filteredLogs.value.length > VIRTUAL_SCROLL_THRESHOLD,
  )

  const fetchExecution = async () => {
    loading.value = true
    try {
      const response = await workflowExecutionApi.getById(executionId)
      if (response.code === 0) {
        execution.value = response.data
      } else {
        toast.error(response.message || '获取执行详情失败')
      }
    } catch (error: any) {
      toast.error(error.message || '获取执行详情失败')
    } finally {
      loading.value = false
    }
  }

  const fetchLogs = async () => {
    logsLoading.value = true
    try {
      const response = await listAllExecutionLogs(executionId)
      if (response.code === 0) {
        logs.value = response.data.items
      } else {
        toast.error(response.message || '获取执行日志失败')
      }
    } catch (error: any) {
      toast.error(error.message || '获取执行日志失败')
    } finally {
      logsLoading.value = false
    }
  }

  const handleLevelChange = (value: unknown) => {
    levelFilter.value = (value === 'all' ? 'all' : String(value)) as
      | LogLevel
      | 'all'
  }

  const formatExecDateTime = (timestamp: string | undefined | null) => {
    if (!timestamp) return '-'
    try {
      return formatTimestamp17(timestamp)
    } catch {
      return '-'
    }
  }

  const formatLogTimestamp = (timestamp: string) => {
    if (!timestamp) return '-'
    try {
      return formatTimestamp17(timestamp, 'HH:mm:ss.SSS')
    } catch {
      return '-'
    }
  }

  const handleLogClick = (log: WorkflowExecutionLog) => {
    return log
  }

  return {
    execution,
    logs,
    loading,
    logsLoading,
    levelFilter,
    levelOptions,
    levelColorClass,
    filteredLogs,
    useVirtualScroll,
    ROW_HEIGHT,
    VIRTUAL_SCROLL_THRESHOLD,
    fetchExecution,
    fetchLogs,
    handleLevelChange,
    formatExecDateTime,
    formatLogTimestamp,
    handleLogClick,
  }
}
