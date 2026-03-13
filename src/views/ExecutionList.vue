<script setup lang="ts">
import { workflowExecutionApi } from '@/api/workflow-execution'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import type { ExecutionStatus, WorkflowExecution } from '@/types/api/index'
import {
  formatTimestamp17,
  fromTimestamp17,
  toTimestamp17,
  isAfter,
} from '@/utils/dateUtils'
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Search,
  X,
} from 'lucide-vue-next'
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import dayjs from 'dayjs'

const route = useRoute()
const router = useRouter()

const workflowId = route.params.id as string
const executions = ref<WorkflowExecution[]>([])
const loading = ref(false)
const statusFilter = ref<ExecutionStatus | 'all'>('all')
const startTimeFilter = ref('')
const endTimeFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const statusOptions: { value: ExecutionStatus | 'all'; label: string }[] = [
  { value: 'all', label: '全部状态' },
  { value: 'pending', label: '待执行' },
  { value: 'running', label: '执行中' },
  { value: 'completed', label: '已完成' },
  { value: 'failed', label: '失败' },
  { value: 'cancelled', label: '已取消' },
]

const statusBadgeConfig: Record<
  ExecutionStatus,
  { variant: string; class: string }
> = {
  pending: {
    variant: 'warning',
    class: 'bg-warning/10 text-warning border-warning/20',
  },
  running: {
    variant: 'info',
    class: 'bg-primary/10 text-primary border-primary/20',
  },
  completed: {
    variant: 'success',
    class: 'bg-success/10 text-success border-success/20',
  },
  failed: { variant: 'error', class: 'bg-error/10 text-error border-error/20' },
  cancelled: {
    variant: 'secondary',
    class: 'bg-muted text-muted-foreground border-border',
  },
}

const statusLabel: Record<ExecutionStatus, string> = {
  pending: '待执行',
  running: '执行中',
  completed: '已完成',
  failed: '失败',
  cancelled: '已取消',
}

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

const visiblePages = computed(() => {
  const pages: number[] = []
  const start = Math.max(1, currentPage.value - 2)
  const end = Math.min(totalPages.value, currentPage.value + 2)
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  return pages
})

const hasActiveFilters = computed(() => {
  return (
    statusFilter.value !== 'all' || startTimeFilter.value || endTimeFilter.value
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
  currentPage.value = 1
  fetchExecutions()
}

const handleClearFilters = () => {
  statusFilter.value = 'all'
  startTimeFilter.value = ''
  endTimeFilter.value = ''
  currentPage.value = 1
  fetchExecutions()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchExecutions()
}

const handleRowClick = (execution: WorkflowExecution) => {
  router.push({ name: 'ExecutionDetail', params: { id: execution.id } })
}

const handleBack = () => {
  router.push({ name: 'WorkflowList' })
}

const formatDateTime = (timestamp: string | undefined | null) => {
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

watch(
  () => route.params.id,
  (newId) => {
    if (newId) {
      currentPage.value = 1
      fetchExecutions()
    }
  },
)

onMounted(() => {
  restoreFiltersFromUrl()
  fetchExecutions()
})
</script>

<template>
  <div class="min-h-screen bg-background">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="mb-8">
        <div
          class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div class="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              class="h-9 text-muted-foreground hover:text-foreground"
              @click="handleBack"
            >
              <ArrowLeft class="w-4 h-4 mr-2" />
              返回工作流列表
            </Button>
          </div>
        </div>
        <div class="mt-4">
          <h1 class="text-2xl font-semibold text-foreground tracking-tight">
            执行实例列表
          </h1>
          <p class="mt-1 text-sm text-muted-foreground">
            查看工作流的所有执行记录和状态
          </p>
        </div>
      </div>

      <div class="bg-card rounded-xl border shadow-sm overflow-hidden">
        <div class="p-4 border-b bg-muted/30">
          <div
            class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
          >
            <div class="flex flex-wrap items-center gap-3">
              <Select
                :model-value="statusFilter"
                @update:model-value="handleStatusChange"
              >
                <SelectTrigger class="w-36 h-9">
                  <SelectValue placeholder="状态筛选" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem
                    v-for="option in statusOptions"
                    :key="option.value"
                    :value="option.value"
                  >
                    {{ option.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
              <DatePicker
                v-model="startTimeFilter"
                placeholder="开始时间"
                class="w-48 h-9"
                @update:model-value="handleStartTimeChange"
              />
              <span class="text-muted-foreground text-sm">至</span>
              <DatePicker
                v-model="endTimeFilter"
                placeholder="结束时间"
                class="w-48 h-9"
                @update:model-value="handleEndTimeChange"
              />

              <Button
                v-if="hasActiveFilters"
                variant="ghost"
                size="sm"
                class="h-9 text-muted-foreground hover:text-foreground"
                @click="handleClearFilters"
              >
                <X class="w-4 h-4 mr-1" />
                清空筛选
              </Button>
            </div>
            <div class="flex gap-3">
              <Button
                variant="default"
                size="sm"
                class="h-9"
                :disabled="loading"
                @click="handleSearch"
              >
                <Search class="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                class="h-9"
                :disabled="loading"
                @click="fetchExecutions"
              >
                <RefreshCw :class="['w-4 h-4 ', { 'animate-spin': loading }]" />
              </Button>
            </div>
          </div>
        </div>

        <div class="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow class="bg-muted/50 hover:bg-muted/50">
                <TableHead class="font-medium text-muted-foreground"
                  >状态</TableHead
                >
                <TableHead class="font-medium text-muted-foreground"
                  >版本号</TableHead
                >
                <TableHead class="font-medium text-muted-foreground"
                  >执行者</TableHead
                >
                <TableHead class="font-medium text-muted-foreground"
                  >开始时间</TableHead
                >
                <TableHead class="font-medium text-muted-foreground"
                  >结束时间</TableHead
                >
                <TableHead class="font-medium text-muted-foreground"
                  >执行时长</TableHead
                >
                <TableHead class="font-medium text-muted-foreground"
                  >结果摘要</TableHead
                >
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-if="loading">
                <TableCell colspan="7" class="text-center py-12">
                  <div class="flex flex-col items-center gap-3">
                    <div
                      class="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"
                    ></div>
                    <span class="text-muted-foreground">加载中...</span>
                  </div>
                </TableCell>
              </TableRow>
              <TableRow v-else-if="executions.length === 0">
                <TableCell colspan="7" class="text-center py-12">
                  <div class="flex flex-col items-center gap-3">
                    <CheckCircle2 class="h-12 w-12 text-muted-foreground/50" />
                    <div class="text-center">
                      <p class="text-muted-foreground">暂无执行记录</p>
                      <p class="text-sm text-muted-foreground/70 mt-1">
                        该工作流尚未执行过
                      </p>
                    </div>
                  </div>
                </TableCell>
              </TableRow>
              <TableRow
                v-for="execution in executions"
                v-else
                :key="execution.id"
                class="cursor-pointer group transition-colors hover:bg-muted/50"
                @click="handleRowClick(execution)"
              >
                <TableCell>
                  <span
                    :class="[
                      'inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border',
                      statusBadgeConfig[execution.status].class,
                    ]"
                  >
                    {{ statusLabel[execution.status] }}
                  </span>
                </TableCell>
                <TableCell>
                  <span
                    class="inline-flex items-center px-2 py-0.5 rounded-md bg-primary/10 text-primary text-sm font-medium"
                  >
                    v{{ execution.versionNumber }}
                  </span>
                </TableCell>
                <TableCell class="text-foreground">{{
                  execution.executorName
                }}</TableCell>
                <TableCell class="text-muted-foreground text-sm">{{
                  formatDateTime(execution.startTime)
                }}</TableCell>
                <TableCell class="text-muted-foreground text-sm">{{
                  formatDateTime(execution.endTime)
                }}</TableCell>
                <TableCell class="text-muted-foreground text-sm font-mono">{{
                  formatDuration(execution)
                }}</TableCell>
                <TableCell class="max-w-xs">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger as-child>
                        <span
                          class="text-muted-foreground text-sm truncate block"
                          >{{ execution.resultSummary || '-' }}</span
                        >
                      </TooltipTrigger>
                      <TooltipContent
                        v-if="execution.resultSummary"
                        class="max-w-xs break-words"
                      >
                        <p>{{ execution.resultSummary }}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <div v-if="totalPages > 1" class="p-4 border-t bg-muted/20">
          <div class="flex items-center justify-between">
            <p class="text-sm text-muted-foreground">
              共
              <span class="font-medium text-foreground">{{ total }}</span>
              条记录
            </p>
            <div class="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                class="h-8"
                :disabled="currentPage === 1"
                @click="handlePageChange(currentPage - 1)"
              >
                <ChevronLeft class="h-4 w-4" />
                上一页
              </Button>
              <div class="flex items-center gap-1">
                <Button
                  v-for="page in visiblePages"
                  :key="page"
                  :variant="page === currentPage ? 'default' : 'outline'"
                  size="sm"
                  class="h-8 w-8 p-0"
                  @click="handlePageChange(page)"
                >
                  {{ page }}
                </Button>
              </div>
              <Button
                variant="outline"
                size="sm"
                class="h-8"
                :disabled="currentPage === totalPages"
                @click="handlePageChange(currentPage + 1)"
              >
                下一页
                <ChevronRight class="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
