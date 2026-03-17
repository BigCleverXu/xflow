<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { useLogStore } from '@/stores/log'
import type { LogCategory, LogLevel } from '@/types/model/log'
import {
  AlertCircle,
  AlertTriangle,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Filter,
  Info,
} from 'lucide-vue-next'
import { LOG_LEVEL_CONFIG } from '@/constants/logLevels'
import { storeToRefs } from 'pinia'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import {
  toDate,
  subtract,
  formatTimestamp17,
  toTimestamp17,
} from '@/utils/dateUtils'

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

const props = defineProps<{
  instanceId?: string
}>()

const logContainerRef = ref<HTMLElement | null>(null)
const autoScroll = ref(true)
const expandedLogs = ref<Set<string>>(new Set())
const copiedLogId = ref<string | null>(null)

const VIRTUAL_SCROLL_THRESHOLD = 100
const ITEM_HEIGHT = 80
const BUFFER_SIZE = 10

const scrollTop = ref(0)
const containerHeight = ref(0)

const LOG_LEVEL_ICONS: Record<string, any> = {
  INFO: Info,
  WARNING: AlertTriangle,
  ERROR: AlertCircle,
  DEBUG: Info,
  FATAL: AlertCircle,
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

const formatLogTime = (timestamp: string): string => {
  if (!timestamp) return '-'
  try {
    return formatTimestamp17(timestamp, 'HH:mm:ss.SSS')
  } catch {
    return '-'
  }
}

const formatDetails = (details: any): string => {
  if (typeof details === 'string') return details
  try {
    return JSON.stringify(details, null, 2)
  } catch {
    return String(details)
  }
}

const levelOptions = [
  { value: 'all', label: '全部级别' },
  { value: 'INFO', label: '信息' },
  { value: 'WARNING', label: '警告' },
  { value: 'ERROR', label: '错误' },
  { value: 'DEBUG', label: '调试' },
  { value: 'FATAL', label: '致命' },
]

const categoryOptions = [
  { value: 'all', label: '全部分类' },
  { value: 'SYSTEM', label: '系统' },
  { value: 'EXECUTION', label: '执行' },
]

const timeRangeOptions = [
  { value: 'all', label: '全部时间' },
  { value: '1h', label: '最近1小时' },
  { value: '6h', label: '最近6小时' },
  { value: '24h', label: '最近24小时' },
  { value: '7d', label: '最近7天' },
]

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
  try {
    const jsonStr = JSON.stringify(log, null, 2)
    await navigator.clipboard.writeText(jsonStr)
    copiedLogId.value = log.id
    setTimeout(() => {
      copiedLogId.value = null
    }, 2000)
  } catch (err) {
    console.error('复制失败:', err)
  }
}

const handleClearFilters = async () => {
  clearFilter()
  if (props.instanceId) {
    await fetchLogsByInstanceId(props.instanceId, {
      page: 1,
      limit: pagination.value.limit,
    })
  }
}

const totalPages = computed(() =>
  Math.ceil(pagination.value.total / pagination.value.limit),
)

const handlePageChange = (page: number) => {
  if (page < 1 || page > totalPages.value) return
  if (props.instanceId) {
    fetchLogsByInstanceId(props.instanceId, {
      page,
      limit: pagination.value.limit,
    })
  }
}

const handleLimitChange = (limit: unknown) => {
  if (limit === null || limit === undefined) return
  const newLimit =
    typeof limit === 'string' ? parseInt(limit, 10) : Number(limit)
  if (props.instanceId && !isNaN(newLimit)) {
    fetchLogsByInstanceId(props.instanceId, { page: 1, limit: newLimit })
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
</script>

<template>
  <div class="log-panel h-full flex flex-col">
    <div class="flex items-center gap-2 p-3 border-b bg-gray-50/80 shrink-0">
      <div class="flex items-center gap-2 flex-1 flex-wrap">
        <Filter class="w-4 h-4 text-muted-foreground" />
        <Input
          :model-value="filter.search || ''"
          placeholder="搜索日志..."
          class="h-8 w-40 text-xs"
          @update:model-value="handleSearchChange"
        />
        <Select
          :model-value="filter.level || 'all'"
          @update:model-value="handleLevelChange"
        >
          <SelectTrigger class="h-8 w-24 text-xs">
            <SelectValue placeholder="级别" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem
              v-for="option in levelOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </SelectItem>
          </SelectContent>
        </Select>
        <Select
          :model-value="filter.category || 'all'"
          @update:model-value="handleCategoryChange"
        >
          <SelectTrigger class="h-8 w-24 text-xs">
            <SelectValue placeholder="分类" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem
              v-for="option in categoryOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </SelectItem>
          </SelectContent>
        </Select>
        <Select
          :model-value="currentTimeRange"
          @update:model-value="handleTimeRangeChange"
        >
          <SelectTrigger class="h-8 w-28 text-xs">
            <Calendar class="w-3 h-3 mr-1" />
            <SelectValue placeholder="时间范围" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem
              v-for="option in timeRangeOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </SelectItem>
          </SelectContent>
        </Select>
        <Button
          v-if="
            filter.level || filter.category || filter.search || filter.startTime
          "
          variant="ghost"
          size="sm"
          class="h-8 text-xs text-muted-foreground"
          @click="handleClearFilters"
        >
          清除筛选
        </Button>
      </div>

      <div class="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon-sm"
          class="h-7 w-7"
          title="滚动到最新"
          @click="scrollToLatest"
        >
          <ChevronDown class="w-4 h-4" />
        </Button>
      </div>
    </div>

    <div
      ref="logContainerRef"
      class="flex-1 overflow-y-auto p-2"
      :class="enableVirtualScroll ? 'relative' : 'space-y-1'"
      @scroll="handleScroll"
    >
      <div
        v-if="logs.length === 0"
        class="flex flex-col items-center justify-center h-full text-muted-foreground"
      >
        <Info class="w-8 h-8 mb-2 opacity-50" />
        <p class="text-sm">暂无日志记录</p>
      </div>

      <template v-else-if="enableVirtualScroll">
        <div :style="{ height: `${totalHeight}px`, position: 'relative' }">
          <div
            :style="{
              position: 'absolute',
              top: `${offsetY}px`,
              left: 0,
              right: 0,
            }"
            class="space-y-1"
          >
            <div
              v-for="log in visibleLogs"
              :key="log.id"
              :class="
                cn(
                  'p-2 rounded-lg text-xs transition-colors cursor-pointer hover:brightness-[0.97]',
                  LOG_LEVEL_CONFIG_LOCAL[log.level].bgClass,
                  isLogExpanded(log.id) && 'ring-1 ring-gray-300',
                )
              "
              @click="toggleLogExpand(log.id)"
            >
              <div class="flex items-start gap-2">
                <component
                  :is="LOG_LEVEL_CONFIG_LOCAL[log.level].icon"
                  :class="
                    cn(
                      'w-4 h-4 mt-0.5 shrink-0',
                      LOG_LEVEL_CONFIG_LOCAL[log.level].colorClass,
                    )
                  "
                />
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2 mb-1 flex-wrap">
                    <span class="text-muted-foreground font-mono">
                      {{ formatLogTime(log.timestamp) }}
                    </span>
                    <span
                      :class="
                        cn(
                          'px-1.5 py-0.5 rounded text-xs font-medium',
                          LOG_LEVEL_CONFIG_LOCAL[log.level].colorClass,
                        )
                      "
                    >
                      {{ log.level }}
                    </span>
                    <span
                      v-if="log.category"
                      :class="
                        cn(
                          'px-1.5 py-0.5 rounded text-xs',
                          CATEGORY_CONFIG[log.category]?.colorClass ||
                            'text-gray-600 bg-gray-100',
                        )
                      "
                    >
                      {{ CATEGORY_CONFIG[log.category]?.label || log.category }}
                    </span>

                    <span
                      v-if="log.executionTime !== undefined"
                      class="ml-auto text-xs text-gray-500 font-mono"
                    >
                      {{ log.executionTime }}ms
                    </span>
                    <ChevronRight
                      :class="
                        cn(
                          'w-3 h-3 transition-transform',
                          log.executionTime === undefined && 'ml-auto',
                          isLogExpanded(log.id) && 'rotate-90',
                        )
                      "
                    />
                  </div>
                  <p class="text-gray-800 break-all">{{ log.message }}</p>
                  <div
                    v-if="isLogExpanded(log.id) && log.details"
                    class="mt-2 p-2 bg-white/80 rounded border text-xs overflow-x-auto font-mono text-gray-600 overflow-y-auto relative"
                  >
                    <div class="absolute top-1 right-1 flex items-center gap-1">
                      <div
                        v-if="copiedLogId === log.id"
                        class="text-green-500 text-xs font-medium px-1.5 py-0.5 bg-green-50 rounded"
                      >
                        已复制
                      </div>
                      <Copy
                        v-else
                        class="w-3 h-3 cursor-pointer hover:text-gray-600"
                        @click.stop="copyLogToClipboard(log)"
                      />
                    </div>
                    <pre class="whitespace-pre-wrap">{{
                      formatDetails(log.details)
                    }}</pre>
                  </div>
                  <div
                    v-if="
                      isLogExpanded(log.id) &&
                      (log.source || log.traceId || log.tags?.length)
                    "
                    class="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground"
                  >
                    <span v-if="log.source">来源: {{ log.source }}</span>
                    <span v-if="log.traceId">追踪ID: {{ log.traceId }}</span>
                    <span v-if="log.tags?.length"
                      >标签: {{ log.tags.join(', ') }}</span
                    >
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>

      <template v-else>
        <div
          v-for="log in logs"
          :key="log.id"
          :class="
            cn(
              'p-2 rounded-lg text-xs transition-colors cursor-pointer hover:brightness-[0.97]',
              LOG_LEVEL_CONFIG_LOCAL[log.level].bgClass,
              isLogExpanded(log.id) && 'ring-1 ring-gray-300',
            )
          "
          @click="toggleLogExpand(log.id)"
        >
          <div class="flex items-start gap-2">
            <component
              :is="LOG_LEVEL_CONFIG_LOCAL[log.level].icon"
              :class="
                cn(
                  'w-4 h-4 mt-0.5 shrink-0',
                  LOG_LEVEL_CONFIG_LOCAL[log.level].colorClass,
                )
              "
            />
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 mb-1 flex-wrap">
                <span class="text-muted-foreground font-mono">
                  {{ formatLogTime(log.timestamp) }}
                </span>
                <span
                  :class="
                    cn(
                      'px-1.5 py-0.5 rounded text-xs font-medium',
                      LOG_LEVEL_CONFIG_LOCAL[log.level].colorClass,
                    )
                  "
                >
                  {{ log.level }}
                </span>
                <span
                  v-if="log.category"
                  :class="
                    cn(
                      'px-1.5 py-0.5 rounded text-xs',
                      CATEGORY_CONFIG[log.category]?.colorClass ||
                        'text-gray-600 bg-gray-100',
                    )
                  "
                >
                  {{ CATEGORY_CONFIG[log.category]?.label || log.category }}
                </span>
                <span
                  v-if="log.executionTime !== undefined"
                  class="ml-auto text-xs text-gray-500 font-mono"
                >
                  {{ log.executionTime }}ms
                </span>
                <ChevronRight
                  :class="
                    cn(
                      'w-3 h-3 transition-transform',
                      log.executionTime === undefined && 'ml-auto',
                      isLogExpanded(log.id) && 'rotate-90',
                    )
                  "
                />
              </div>
              <p class="text-gray-800 break-all">{{ log.message }}</p>
              <div
                v-if="isLogExpanded(log.id) && log.details"
                class="mt-2 p-2 bg-white/80 rounded border text-xs overflow-x-auto font-mono text-gray-600 overflow-y-auto relative"
              >
                <div class="absolute top-1 right-1 flex items-center gap-1">
                  <div
                    v-if="copiedLogId === log.id"
                    class="text-green-500 text-xs font-medium px-1.5 py-0.5 bg-green-50 rounded"
                  >
                    已复制
                  </div>
                  <Copy
                    v-else
                    class="w-3 h-3 cursor-pointer hover:text-gray-600"
                    @click.stop="copyLogToClipboard(log)"
                  />
                </div>
                <pre class="whitespace-pre-wrap">{{
                  formatDetails(log.details)
                }}</pre>
              </div>
              <div
                v-if="
                  isLogExpanded(log.id) &&
                  (log.source || log.traceId || log.tags?.length)
                "
                class="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground"
              >
                <span v-if="log.source">来源: {{ log.source }}</span>
                <span v-if="log.traceId">追踪ID: {{ log.traceId }}</span>
                <span v-if="log.tags?.length"
                  >标签: {{ log.tags.join(', ') }}</span
                >
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>

    <div
      v-if="pagination.total > 0"
      class="border-t bg-gray-50/80 shrink-0 px-3 py-2"
    >
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2 text-xs text-muted-foreground">
          <span>第 {{ pagination.page }} / {{ totalPages }} 页</span>
          <span>|</span>
          <span>共 {{ pagination.total }} 条</span>
          <span>|</span>
          <span>每页</span>
          <Select
            :model-value="String(pagination.limit)"
            @update:model-value="handleLimitChange"
          >
            <SelectTrigger class="h-6 w-16 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="20">20</SelectItem>
              <SelectItem value="50">50</SelectItem>
              <SelectItem value="100">100</SelectItem>
            </SelectContent>
          </Select>
          <span>条</span>
        </div>
        <div class="flex items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            class="h-6 w-6 p-0"
            :disabled="pagination.page <= 1 || loading"
            @click="handlePageChange(1)"
          >
            <ChevronLeft class="w-3 h-3" />
            <ChevronLeft class="w-3 h-3 -ml-2" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            class="h-6 w-6 p-0"
            :disabled="pagination.page <= 1 || loading"
            @click="handlePageChange(pagination.page - 1)"
          >
            <ChevronLeft class="w-3 h-3" />
          </Button>
          <span class="px-2 text-xs min-w-[60px] text-center"
            >{{ pagination.page }} / {{ totalPages }}</span
          >
          <Button
            variant="outline"
            size="sm"
            class="h-6 w-6 p-0"
            :disabled="pagination.page >= totalPages || loading"
            @click="handlePageChange(pagination.page + 1)"
          >
            <ChevronRight class="w-3 h-3" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            class="h-6 w-6 p-0"
            :disabled="pagination.page >= totalPages || loading"
            @click="handlePageChange(totalPages)"
          >
            <ChevronRight class="w-3 h-3" />
            <ChevronRight class="w-3 h-3 -ml-2" />
          </Button>
        </div>
      </div>
    </div>

    <div class="border-t bg-gray-50/80 shrink-0">
      <div
        class="flex items-center justify-between px-3 py-1.5 border-b border-gray-200/50"
      >
        <div class="flex items-center gap-3 text-xs">
          <span class="text-muted-foreground">级别统计:</span>
          <span v-if="stats.debug > 0" class="text-gray-500">
            <span class="font-medium">{{ stats.debug }}</span> 调试
          </span>
          <span v-if="stats.info > 0" class="text-blue-500">
            <span class="font-medium">{{ stats.info }}</span> 信息
          </span>
          <span v-if="stats.warning > 0" class="text-yellow-500">
            <span class="font-medium">{{ stats.warning }}</span> 警告
          </span>
          <span v-if="stats.error > 0" class="text-red-500">
            <span class="font-medium">{{ stats.error }}</span> 错误
          </span>
          <span v-if="stats.fatal > 0" class="text-purple-600">
            <span class="font-medium">{{ stats.fatal }}</span> 致命
          </span>
        </div>
      </div>
      <div class="flex items-center justify-between px-3 py-1.5">
        <div class="flex items-center gap-3 text-xs">
          <span class="text-muted-foreground">分类统计:</span>
          <span v-if="categoryStats.system > 0" class="text-slate-600">
            <span class="font-medium">{{ categoryStats.system }}</span> 系统
          </span>
          <span v-if="categoryStats.execution > 0" class="text-green-600">
            <span class="font-medium">{{ categoryStats.execution }}</span> 执行
          </span>
          <span v-if="categoryStats.uncategorized > 0" class="text-gray-500">
            <span class="font-medium">{{ categoryStats.uncategorized }}</span>
            未分类
          </span>
        </div>
        <div class="flex items-center gap-2 text-xs text-muted-foreground">
          <span>共 {{ logs.length }} 条日志</span>
          <span v-if="enableVirtualScroll" class="text-green-600">
            | 虚拟滚动已启用
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
