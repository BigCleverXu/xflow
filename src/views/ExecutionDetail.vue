<script setup lang="ts">
import { workflowExecutionApi } from '@/api/workflow-execution'
import { listAllExecutionLogs } from '@/api/workflow-execution-log'
import LogDetailDialog from '@/components/logs-info/LogDetailDialog.vue'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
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
import type {
  ExecutionStatus,
  LogLevel,
  WorkflowExecution,
  WorkflowExecutionLog,
} from '@/types/api/index'
import { formatTimestamp17 } from '@/utils/dateUtils'
import { useVirtualizer } from '@tanstack/vue-virtual'
import { AlertCircle, ArrowLeft, FileText, RefreshCw } from 'lucide-vue-next'
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'

const route = useRoute()
const router = useRouter()

const executionId = route.params.id as string
const execution = ref<WorkflowExecution | null>(null)
const logs = ref<WorkflowExecutionLog[]>([])
const loading = ref(false)
const logsLoading = ref(false)
const levelFilter = ref<LogLevel | 'all'>('all')
const dialogOpen = ref(false)
const selectedLog = ref<WorkflowExecutionLog | null>(null)

const VIRTUAL_SCROLL_THRESHOLD = 100
const ROW_HEIGHT = 49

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

const levelOptions: { value: LogLevel | 'all'; label: string }[] = [
  { value: 'all', label: '全部级别' },
  { value: 'DEBUG', label: '调试' },
  { value: 'INFO', label: '信息' },
  { value: 'WARNING', label: '警告' },
  { value: 'ERROR', label: '错误' },
  { value: 'FATAL', label: '致命' },
]

const levelColorClass: Record<LogLevel, string> = {
  DEBUG: 'text-gray-600 bg-gray-100 border-gray-200',
  INFO: 'text-primary bg-primary/10 border-primary/20',
  WARNING: 'text-warning bg-warning/10 border-warning/20',
  ERROR: 'text-error bg-error/10 border-error/20',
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

const virtualListRef = ref<HTMLElement | null>(null)

const virtualizer = useVirtualizer(
  computed(() => ({
    count: filteredLogs.value.length,
    getScrollElement: () => virtualListRef.value,
    estimateSize: () => ROW_HEIGHT,
    overscan: 10,
  })),
)

const virtualItems = computed(() => virtualizer.value.getVirtualItems())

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

const handleBack = () => {
  if (execution.value) {
    router.push({
      name: 'ExecutionList',
      params: { id: execution.value.workflowId },
    })
  } else {
    router.back()
  }
}

const formatDateTime = (timestamp: string | undefined | null) => {
  if (!timestamp) return '-'
  try {
    return formatTimestamp17(timestamp)
  } catch {
    return '-'
  }
}

const formatTimestamp = (timestamp: string) => {
  if (!timestamp) return '-'
  try {
    return formatTimestamp17(timestamp, 'HH:mm:ss.SSS')
  } catch {
    return '-'
  }
}

const handleLogClick = (log: WorkflowExecutionLog) => {
  selectedLog.value = log
  dialogOpen.value = true
}

const handleDialogClose = (open: boolean) => {
  dialogOpen.value = open
  if (!open) {
    selectedLog.value = null
  }
}

watch(
  () => route.params.id,
  (newId) => {
    if (newId) {
      fetchExecution()
      fetchLogs()
    }
  },
)

onMounted(() => {
  fetchExecution()
  fetchLogs()
})
</script>

<template>
  <div class="min-h-screen bg-background">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="mb-8">
        <div class="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            class="h-9 text-muted-foreground hover:text-foreground"
            @click="handleBack"
          >
            <ArrowLeft class="w-4 h-4 mr-2" />
            返回执行列表
          </Button>
        </div>
        <div class="mt-4">
          <h1 class="text-2xl font-semibold text-foreground tracking-tight">
            执行详情
          </h1>
          <p class="mt-1 text-sm text-muted-foreground">
            查看工作流执行的详细信息和日志
          </p>
        </div>
      </div>

      <div v-if="loading" class="text-center py-12">
        <div class="flex flex-col items-center gap-3">
          <div
            class="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"
          ></div>
          <span class="text-muted-foreground">加载中...</span>
        </div>
      </div>

      <template v-else-if="execution">
        <div class="bg-card rounded-xl border shadow-sm overflow-hidden mb-6">
          <div class="p-6 border-b bg-muted/30">
            <h2 class="text-lg font-semibold text-foreground">基本信息</h2>
            <p class="text-sm text-muted-foreground mt-1">
              执行实例的核心状态信息
            </p>
          </div>
          <div class="p-6">
            <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              <div class="space-y-1">
                <span
                  class="text-xs font-medium text-muted-foreground uppercase tracking-wider"
                  >状态</span
                >
                <div class="mt-2">
                  <span
                    :class="[
                      'inline-flex items-center px-2.5 py-1 rounded-md text-sm font-medium border',
                      statusBadgeConfig[execution.status].class,
                    ]"
                  >
                    {{ statusLabel[execution.status] }}
                  </span>
                </div>
              </div>
              <div class="space-y-1">
                <span
                  class="text-xs font-medium text-muted-foreground uppercase tracking-wider"
                  >版本号</span
                >
                <div class="mt-2">
                  <span
                    class="inline-flex items-center px-2 py-0.5 rounded-md bg-primary/10 text-primary text-sm font-medium"
                  >
                    v{{ execution.versionNumber }}
                  </span>
                </div>
              </div>
              <div class="space-y-1">
                <span
                  class="text-xs font-medium text-muted-foreground uppercase tracking-wider"
                  >执行者</span
                >
                <div class="mt-2 font-medium text-foreground">
                  {{ execution.executorName }}
                </div>
              </div>
              <div class="space-y-1">
                <span
                  class="text-xs font-medium text-muted-foreground uppercase tracking-wider"
                  >开始时间</span
                >
                <div class="mt-2 font-medium text-foreground text-sm">
                  {{ formatDateTime(execution.startTime) }}
                </div>
              </div>
              <div class="space-y-1">
                <span
                  class="text-xs font-medium text-muted-foreground uppercase tracking-wider"
                  >结束时间</span
                >
                <div class="mt-2 font-medium text-foreground text-sm">
                  {{ formatDateTime(execution.endTime) }}
                </div>
              </div>
              <div class="space-y-1">
                <span
                  class="text-xs font-medium text-muted-foreground uppercase tracking-wider"
                  >结果摘要</span
                >
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger as-child>
                      <div
                        class="mt-2 font-medium text-foreground text-sm truncate"
                      >
                        {{ execution.resultSummary || '-' }}
                      </div>
                    </TooltipTrigger>
                    <TooltipContent
                      v-if="execution.resultSummary"
                      class="max-w-xs break-words"
                    >
                      <p>{{ execution.resultSummary }}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>
            <Alert
              v-if="execution.errorMessage"
              variant="destructive"
              class="mt-6 border-error/30 bg-error/5"
            >
              <div class="flex items-center gap-3">
                <AlertCircle class="w-4 h-4 text-error" />
                <AlertDescription>
                  <span class="font-medium text-error">错误信息：</span>
                  <span class="text-error/90">{{
                    execution.errorMessage
                  }}</span>
                </AlertDescription>
              </div>
            </Alert>
          </div>
        </div>

        <div class="bg-card rounded-xl border shadow-sm overflow-hidden">
          <div class="p-4 border-b bg-muted/30">
            <div
              class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
            >
              <div>
                <h2 class="text-lg font-semibold text-foreground">执行日志</h2>
                <p class="text-sm text-muted-foreground mt-1">
                  共 {{ filteredLogs.length }} 条日志记录
                </p>
              </div>
              <div class="flex items-center gap-3">
                <Select
                  :model-value="levelFilter"
                  @update:model-value="handleLevelChange"
                >
                  <SelectTrigger class="w-32 h-9">
                    <SelectValue placeholder="日志级别" />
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
                <Button
                  variant="outline"
                  size="sm"
                  class="h-9"
                  :disabled="logsLoading"
                  @click="fetchLogs"
                >
                  <RefreshCw
                    :class="['w-4 h-4', { 'animate-spin': logsLoading }]"
                  />
                </Button>
              </div>
            </div>
          </div>

          <template v-if="useVirtualScroll">
            <div ref="virtualListRef" class="h-[500px] overflow-auto">
              <Table>
                <TableHeader class="sticky top-0 bg-card z-10 shadow-sm">
                  <TableRow class="bg-muted/50 hover:bg-muted/50">
                    <TableHead class="font-medium text-muted-foreground w-24"
                      >级别</TableHead
                    >
                    <TableHead class="font-medium text-muted-foreground w-32"
                      >时间</TableHead
                    >
                    <TableHead class="font-medium text-muted-foreground w-48"
                      >节点ID</TableHead
                    >
                    <TableHead class="font-medium text-muted-foreground"
                      >消息</TableHead
                    >
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow v-if="logsLoading">
                    <TableCell colspan="4" class="text-center py-12">
                      <div class="flex flex-col items-center gap-3">
                        <div
                          class="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"
                        ></div>
                        <span class="text-muted-foreground">加载中...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                  <TableRow v-else-if="filteredLogs.length === 0">
                    <TableCell colspan="4" class="text-center py-12">
                      <div class="flex flex-col items-center gap-3">
                        <FileText class="h-12 w-12 text-muted-foreground/50" />
                        <div class="text-center">
                          <p class="text-muted-foreground">暂无日志记录</p>
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                  <template v-else>
                    <tr style="height: 0">
                      <td
                        :colspan="4"
                        :style="{ height: `${virtualItems[0]?.start ?? 0}px` }"
                      />
                    </tr>
                    <TableRow
                      v-for="virtualItem in virtualItems"
                      :key="filteredLogs[virtualItem.index].id"
                      class="cursor-pointer group transition-colors hover:bg-muted/50"
                      @click="handleLogClick(filteredLogs[virtualItem.index])"
                    >
                      <TableCell>
                        <span
                          :class="[
                            'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border',
                            levelColorClass[
                              filteredLogs[virtualItem.index].logLevel
                            ],
                          ]"
                        >
                          {{ filteredLogs[virtualItem.index].logLevel }}
                        </span>
                      </TableCell>
                      <TableCell
                        class="font-mono text-sm text-muted-foreground"
                        >{{
                          formatTimestamp(
                            filteredLogs[virtualItem.index].logTime,
                          )
                        }}</TableCell
                      >
                      <TableCell
                        class="font-mono text-sm text-muted-foreground truncate max-w-48"
                      >
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger as-child>
                              <span>{{
                                filteredLogs[virtualItem.index].nodeId
                              }}</span>
                            </TooltipTrigger>
                            <TooltipContent class="max-w-xs break-words">
                              <p>
                                {{ filteredLogs[virtualItem.index].nodeId }}
                              </p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </TableCell>
                      <TableCell class="text-sm text-foreground">{{
                        filteredLogs[virtualItem.index].message
                      }}</TableCell>
                    </TableRow>
                  </template>
                </TableBody>
              </Table>
            </div>
          </template>

          <template v-else>
            <div class="max-h-[500px] overflow-auto">
              <Table>
                <TableHeader class="sticky top-0 bg-card z-10 shadow-sm">
                  <TableRow class="bg-muted/50 hover:bg-muted/50">
                    <TableHead class="font-medium text-muted-foreground w-24"
                      >级别</TableHead
                    >
                    <TableHead class="font-medium text-muted-foreground w-32"
                      >时间</TableHead
                    >
                    <TableHead class="font-medium text-muted-foreground w-48"
                      >节点ID</TableHead
                    >
                    <TableHead class="font-medium text-muted-foreground"
                      >消息</TableHead
                    >
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow v-if="logsLoading">
                    <TableCell colspan="4" class="text-center py-12">
                      <div class="flex flex-col items-center gap-3">
                        <div
                          class="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"
                        ></div>
                        <span class="text-muted-foreground">加载中...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                  <TableRow v-else-if="filteredLogs.length === 0">
                    <TableCell colspan="4" class="text-center py-12">
                      <div class="flex flex-col items-center gap-3">
                        <FileText class="h-12 w-12 text-muted-foreground/50" />
                        <div class="text-center">
                          <p class="text-muted-foreground">暂无日志记录</p>
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                  <TableRow
                    v-for="log in filteredLogs"
                    v-else
                    :key="log.id"
                    class="cursor-pointer group transition-colors hover:bg-muted/50"
                    @click="handleLogClick(log)"
                  >
                    <TableCell>
                      <span
                        :class="[
                          'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border',
                          levelColorClass[log.logLevel],
                        ]"
                      >
                        {{ log.logLevel }}
                      </span>
                    </TableCell>
                    <TableCell
                      class="font-mono text-sm text-muted-foreground"
                      >{{ formatTimestamp(log.logTime) }}</TableCell
                    >
                    <TableCell
                      class="font-mono text-sm text-muted-foreground truncate max-w-48"
                    >
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger as-child>
                            <span>{{ log.nodeId }}</span>
                          </TooltipTrigger>
                          <TooltipContent class="max-w-xs break-words">
                            <p>{{ log.nodeId }}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </TableCell>
                    <TableCell class="text-sm text-foreground">{{
                      log.message
                    }}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </template>
        </div>

        <LogDetailDialog
          :open="dialogOpen"
          :log="selectedLog"
          @update:open="handleDialogClose"
        />
      </template>
    </div>
  </div>
</template>
