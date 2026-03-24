import { ref, computed, watch, nextTick } from 'vue'
import { storeToRefs } from 'pinia'
import { useLogStore } from '@/stores/log'
import type { LogCategory, LogLevel } from '@/types/model/log'
import { LOG_LEVEL_CONFIG } from '@/constants/logLevels'
import { toDate, subtract, toTimestamp17 } from '@/utils/dateUtils'
import { useClipboard } from '@vueuse/core'

const VIRTUAL_SCROLL_THRESHOLD = 100
const ITEM_HEIGHT = 80
const BUFFER_SIZE = 10

export const useLogPanel = (instanceId?: string) => {
  const logStore = useLogStore()

  const { logs, stats, filter, categoryStats, pagination, loading } =
    storeToRefs(logStore)
  const {
    setLevelFilter,
    setSearchFilter,
    setCategoryFilter,
    setTimeRangeFilter,
    clearFilter,
    fetchLogsByInstanceId,
    applyFilters,
  } = logStore

  const logContainerRef = ref<HTMLElement | null>(null)
  const autoScroll = ref(true)
  const expandedLogs = ref<Set<string>>(new Set())
  const copiedLogId = ref<string | null>(null)

  const { copy } = useClipboard()

  const scrollTop = ref(0)
  const containerHeight = ref(0)

  const LOG_LEVEL_ICONS: Record<string, any> = {
    INFO: null,
    WARNING: null,
    ERROR: null,
    DEBUG: null,
    FATAL: null,
  }

  const LOG_LEVEL_CONFIG_LOCAL: Record<
    LogLevel,
    { icon: any; colorClass: string; bgClass: string }
  > = {
    INFO: {
      icon: LOG_LEVEL_ICONS.INFO,
      colorClass: LOG_LEVEL_CONFIG.INFO.colorClass,
      bgClass: LOG_LEVEL_CONFIG.INFO.bgClass,
    },
    WARNING: {
      icon: LOG_LEVEL_ICONS.WARNING,
      colorClass: LOG_LEVEL_CONFIG.WARNING.colorClass,
      bgClass: LOG_LEVEL_CONFIG.WARNING.bgClass,
    },
    ERROR: {
      icon: LOG_LEVEL_ICONS.ERROR,
      colorClass: LOG_LEVEL_CONFIG.ERROR.colorClass,
      bgClass: LOG_LEVEL_CONFIG.ERROR.bgClass,
    },
    DEBUG: {
      icon: LOG_LEVEL_ICONS.DEBUG,
      colorClass: LOG_LEVEL_CONFIG.DEBUG.colorClass,
      bgClass: LOG_LEVEL_CONFIG.DEBUG.bgClass,
    },
    FATAL: {
      icon: LOG_LEVEL_ICONS.FATAL,
      colorClass: 'text-purple-600',
      bgClass: 'bg-purple-50',
    },
  }

  const CATEGORY_CONFIG: Record<
    LogCategory,
    { label: string; colorClass: string }
  > = {
    SYSTEM: { label: '系统', colorClass: 'text-slate-600 bg-slate-100' },
    EXECUTION: { label: '执行', colorClass: 'text-green-600 bg-green-100' },
  }

  const currentTimeRange = computed(() => {
    if (!filter.value.startTime && !filter.value.endTime) {
      return 'all'
    }

    const now = toDate()
    const startTime = filter.value.startTime
      ? toDate(filter.value.startTime)
      : null

    if (!startTime) {
      return 'all'
    }

    const diffMs = now.getTime() - startTime.getTime()
    const diffHours = diffMs / (1000 * 60 * 60)

    if (Math.abs(diffHours - 1) < 0.1) return '1h'
    if (Math.abs(diffHours - 6) < 0.1) return '6h'
    if (Math.abs(diffHours - 24) < 0.1) return '24h'

    const diffDays = diffHours / 24
    if (Math.abs(diffDays - 7) < 0.1) return '7d'

    return 'all'
  })

  const enableVirtualScroll = computed(
    () => logs.value.length > VIRTUAL_SCROLL_THRESHOLD,
  )

  const visibleRange = computed(() => {
    if (!enableVirtualScroll.value) {
      return { start: 0, end: logs.value.length }
    }

    const start = Math.max(
      0,
      Math.floor(scrollTop.value / ITEM_HEIGHT) - BUFFER_SIZE,
    )
    const visibleCount =
      Math.ceil(containerHeight.value / ITEM_HEIGHT) + BUFFER_SIZE * 2
    const end = Math.min(logs.value.length, start + visibleCount)

    return { start, end }
  })

  const visibleLogs = computed(() => {
    if (!enableVirtualScroll.value) {
      return logs.value
    }
    return logs.value.slice(visibleRange.value.start, visibleRange.value.end)
  })

  const totalHeight = computed(() => {
    return logs.value.length * ITEM_HEIGHT
  })

  const offsetY = computed(() => {
    return visibleRange.value.start * ITEM_HEIGHT
  })

  const totalPages = computed(() =>
    Math.ceil(pagination.value.total / pagination.value.limit),
  )

  const scrollToBottom = async () => {
    if (!autoScroll.value || !logContainerRef.value) return

    await nextTick()
    logContainerRef.value.scrollTop = logContainerRef.value.scrollHeight
  }

  watch(
    () => logs.value.length,
    () => {
      scrollToBottom()
    },
  )

  const handleScroll = () => {
    if (!logContainerRef.value) return

    const { scrollTop: st, scrollHeight, clientHeight } = logContainerRef.value

    if (enableVirtualScroll.value) {
      scrollTop.value = st
      containerHeight.value = clientHeight
    }

    const isAtBottom = scrollHeight - st - clientHeight < 50
    autoScroll.value = isAtBottom
  }

  const scrollToLatest = () => {
    if (!logContainerRef.value) return
    logContainerRef.value.scrollTop = logContainerRef.value.scrollHeight
    autoScroll.value = true
  }

  const handleLevelChange = async (value: unknown) => {
    if (value === 'all' || value === null) {
      setLevelFilter(undefined)
    } else {
      setLevelFilter(String(value) as LogLevel)
    }
    await applyFilters()
  }

  const handleCategoryChange = async (value: unknown) => {
    if (value === 'all' || value === null) {
      setCategoryFilter(undefined)
    } else {
      setCategoryFilter(String(value) as LogCategory)
    }
    await applyFilters()
  }

  const handleSearchChange = async (value: string | number) => {
    setSearchFilter(String(value) || undefined)
    await applyFilters()
  }

  const handleTimeRangeChange = async (value: unknown) => {
    if (value === 'all' || value === null) {
      setTimeRangeFilter(undefined, undefined)
      await applyFilters()
      return
    }

    const now = toDate()
    let startTime: Date

    switch (value) {
      case '1h':
        startTime = toDate(subtract(now, 1, 'hour'))
        break
      case '6h':
        startTime = toDate(subtract(now, 6, 'hour'))
        break
      case '24h':
        startTime = toDate(subtract(now, 24, 'hour'))
        break
      case '7d':
        startTime = toDate(subtract(now, 7, 'day'))
        break
      default:
        return
    }

    setTimeRangeFilter(toTimestamp17(startTime), toTimestamp17(now))
    await applyFilters()
  }

  const toggleLogExpand = (logId: string) => {
    if (expandedLogs.value.has(logId)) {
      expandedLogs.value.delete(logId)
    } else {
      expandedLogs.value.add(logId)
    }
  }

  const isLogExpanded = (logId: string) => {
    return expandedLogs.value.has(logId)
  }

  const copyLogToClipboard = async (log: any) => {
    const jsonStr = JSON.stringify(log, null, 2)
    await copy(jsonStr)
    copiedLogId.value = log.id
    setTimeout(() => {
      copiedLogId.value = null
    }, 2000)
  }

  const handleClearFilters = async () => {
    clearFilter()
    if (instanceId) {
      await fetchLogsByInstanceId(instanceId, {
        page: 1,
        limit: pagination.value.limit,
      })
    }
  }

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages.value) return
    if (instanceId) {
      fetchLogsByInstanceId(instanceId, {
        page,
        limit: pagination.value.limit,
      })
    }
  }

  const handleLimitChange = (limit: unknown) => {
    if (limit === null || limit === undefined) return
    const newLimit =
      typeof limit === 'string' ? parseInt(limit, 10) : Number(limit)
    if (instanceId && !isNaN(newLimit)) {
      fetchLogsByInstanceId(instanceId, { page: 1, limit: newLimit })
    }
  }

  const resizeObserver = ref<ResizeObserver | null>(null)

  onMounted(() => {
    if (logContainerRef.value) {
      containerHeight.value = logContainerRef.value.clientHeight

      resizeObserver.value = new ResizeObserver((entries) => {
        for (const entry of entries) {
          containerHeight.value = entry.contentRect.height
        }
      })
      resizeObserver.value.observe(logContainerRef.value)
    }
  })

  onUnmounted(() => {
    if (resizeObserver.value) {
      resizeObserver.value.disconnect()
    }
  })

  return {
    logs,
    stats,
    filter,
    categoryStats,
    pagination,
    loading,
    logContainerRef,
    autoScroll,
    expandedLogs,
    copiedLogId,
    currentTimeRange,
    enableVirtualScroll,
    visibleRange,
    visibleLogs,
    totalHeight,
    offsetY,
    totalPages,
    LOG_LEVEL_CONFIG_LOCAL,
    CATEGORY_CONFIG,
    handleScroll,
    scrollToLatest,
    handleLevelChange,
    handleCategoryChange,
    handleSearchChange,
    handleTimeRangeChange,
    toggleLogExpand,
    isLogExpanded,
    copyLogToClipboard,
    handleClearFilters,
    handlePageChange,
    handleLimitChange,
  }
}
