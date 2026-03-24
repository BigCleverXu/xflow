import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { workflowExecutionApi } from '@/api/workflow-execution'
import { usePagination } from '@/composables/usePagination'
import {
  formatTimestamp17,
  fromTimestamp17,
  toTimestamp17,
} from '@/utils/dateUtils'
import { toast } from 'vue-sonner'
import dayjs from 'dayjs'
import type { ExecutionStatus, WorkflowExecution } from '@/types/api/index'

export interface UseExecutionListOptions {
  workflowId: string
}

export function useExecutionList(options: UseExecutionListOptions) {
  const { workflowId } = options

  const route = useRoute()
  const router = useRouter()

  const executions = ref<WorkflowExecution[]>([])
  const loading = ref(false)
  const statusFilter = ref<ExecutionStatus | 'all'>('all')
  const startTimeFilter = ref('')
  const endTimeFilter = ref('')

  const {
    currentPage,
    total,
    pageSize,
    totalPages,
    reset: resetPage,
  } = usePagination()

  const statusOptions: { value: ExecutionStatus | 'all'; label: string }[] = [
    { value: 'all', label: '全部状态' },
    { value: 'pending', label: '待执行' },
    { value: 'running', label: '执行中' },
    { value: 'completed', label: '已完成' },
    { value: 'failed', label: '失败' },
    { value: 'cancelled', label: '已取消' },
  ]

  const hasActiveFilters = computed(() => {
    return (
      statusFilter.value !== 'all' ||
      startTimeFilter.value ||
      endTimeFilter.value
    )
  })

  const validateTimeRange = (): boolean => {
    if (startTimeFilter.value && endTimeFilter.value) {
      const start = dayjs(startTimeFilter.value, 'YYYY-MM-DD HH:mm:ss')
      const end = dayjs(endTimeFilter.value, 'YYYY-MM-DD HH:mm:ss')
      if (start.isValid() && end.isValid() && start.isAfter(end)) {
        toast.error('开始时间不能大于结束时间')
        return false
      }
    }
    return true
  }

  const convertToTimestamp17 = (datetime: string): string | undefined => {
    if (!datetime) return undefined
    const d = dayjs(datetime, 'YYYY-MM-DD HH:mm:ss')
    if (!d.isValid()) return undefined
    return toTimestamp17(d)
  }

  const syncFiltersToUrl = () => {
    const query: Record<string, string> = {}
    if (statusFilter.value !== 'all') {
      query.status = statusFilter.value
    }
    if (startTimeFilter.value) {
      query.startTime = startTimeFilter.value
    }
    if (endTimeFilter.value) {
      query.endTime = endTimeFilter.value
    }
    if (currentPage.value > 1) {
      query.page = String(currentPage.value)
    }
    router.replace({ query })
  }

  const restoreFiltersFromUrl = () => {
    const query = route.query
    if (query.status && typeof query.status === 'string') {
      statusFilter.value = query.status as ExecutionStatus
    }
    if (query.startTime && typeof query.startTime === 'string') {
      startTimeFilter.value = query.startTime
    }
    if (query.endTime && typeof query.endTime === 'string') {
      endTimeFilter.value = query.endTime
    }
    if (query.page && typeof query.page === 'string') {
      const page = parseInt(query.page, 10)
      if (!isNaN(page) && page > 0) {
        currentPage.value = page
      }
    }
  }

  const fetchExecutions = async () => {
    if (!validateTimeRange()) return

    loading.value = true
    try {
      const params: any = {
        workflowId,
        page: currentPage.value,
        limit: pageSize.value,
      }
      if (statusFilter.value !== 'all') {
        params.status = statusFilter.value
      }
      const startTimestamp = convertToTimestamp17(startTimeFilter.value)
      const endTimestamp = convertToTimestamp17(endTimeFilter.value)
      if (startTimestamp) {
        params.startTime = startTimestamp
      }
      if (endTimestamp) {
        params.endTime = endTimestamp
      }
      const response = await workflowExecutionApi.list(params)
      if (response.code === 0) {
        executions.value = response.data.items
        total.value = response.data.total
        syncFiltersToUrl()
      } else {
        toast.error(response.message || '获取执行列表失败')
      }
    } catch (error: any) {
      toast.error(error.message || '获取执行列表失败')
    } finally {
      loading.value = false
    }
  }

  const handleStatusChange = (value: unknown) => {
    statusFilter.value = (value === 'all' ? 'all' : String(value)) as
      | ExecutionStatus
      | 'all'
  }

  const handleStartTimeChange = () => {}

  const handleEndTimeChange = () => {}

  const handleSearch = () => {
    resetPage()
    fetchExecutions()
  }

  const handleClearFilters = () => {
    statusFilter.value = 'all'
    startTimeFilter.value = ''
    endTimeFilter.value = ''
    resetPage()
    fetchExecutions()
  }

  const handleRowClick = (execution: WorkflowExecution) => {
    router.push({ name: 'ExecutionDetail', params: { id: execution.id } })
  }

  const handleBack = () => {
    router.push({ name: 'WorkflowList' })
  }

  const formatExecDateTime = (timestamp: string | undefined | null) => {
    if (!timestamp) return '-'
    try {
      return formatTimestamp17(timestamp)
    } catch {
      return '-'
    }
  }

  const formatDuration = (execution: WorkflowExecution): string => {
    if (!execution.startTime) return '-'
    try {
      const start = fromTimestamp17(execution.startTime).getTime()
      const end = execution.endTime
        ? fromTimestamp17(execution.endTime).getTime()
        : Date.now()
      const durationMs = end - start
      if (durationMs < 0 || isNaN(durationMs)) return '-'

      const seconds = durationMs / 1000
      return `${seconds.toFixed(3)}s`
    } catch {
      return '-'
    }
  }

  const handlePageChange = (page: number) => {
    currentPage.value = page
    fetchExecutions()
  }

  const init = () => {
    restoreFiltersFromUrl()
    fetchExecutions()
  }

  watch(
    () => route.params.id,
    (newId) => {
      if (newId) {
        resetPage()
        fetchExecutions()
      }
    },
  )

  return {
    executions,
    loading,
    statusFilter,
    startTimeFilter,
    endTimeFilter,
    currentPage,
    total,
    pageSize,
    totalPages,
    statusOptions,
    hasActiveFilters,
    handleStatusChange,
    handleStartTimeChange,
    handleEndTimeChange,
    handleSearch,
    handleClearFilters,
    handleRowClick,
    handleBack,
    handlePageChange,
    formatExecDateTime,
    formatDuration,
    fetchExecutions,
    init,
  }
}
