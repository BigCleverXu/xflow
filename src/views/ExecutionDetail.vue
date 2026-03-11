<script setup lang="ts">
  import { workflowExecutionApi } from '@/api/workflow-execution'
  import { listAllExecutionLogs } from '@/api/workflow-execution-log'
  import { Alert, AlertDescription } from '@/components/ui/alert'
  import { Badge } from '@/components/ui/badge'
  import { Button } from '@/components/ui/button'
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
  import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
  import LogDetailDialog from '@/components/LogDetailDialog.vue'
  import type { ExecutionStatus, WorkflowExecution, WorkflowExecutionLog, LogLevel } from '@/types/api/index'
  import { AlertCircle, ArrowLeft, RefreshCw } from 'lucide-vue-next'
  import { onMounted, ref, watch, computed } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { toast } from 'vue-sonner'
  import { formatTimestamp17 } from '@/utils/dateUtils'
  import { useVirtualizer } from '@tanstack/vue-virtual'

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

  const statusBadgeVariant: Record<ExecutionStatus, 'warning' | 'info' | 'success' | 'error' | 'secondary'> = {
    pending: 'warning',
    running: 'info',
    completed: 'success',
    failed: 'error',
    cancelled: 'secondary'
  }

  const statusLabel: Record<ExecutionStatus, string> = {
    pending: '待执行',
    running: '执行中',
    completed: '已完成',
    failed: '失败',
    cancelled: '已取消'
  }

  const levelOptions: { value: LogLevel | 'all'; label: string }[] = [
    { value: 'all', label: '全部级别' },
    { value: 'DEBUG', label: '调试' },
    { value: 'INFO', label: '信息' },
    { value: 'WARNING', label: '警告' },
    { value: 'ERROR', label: '错误' },
    { value: 'FATAL', label: '致命' }
  ]

  const levelColorClass: Record<LogLevel, string> = {
    DEBUG: 'text-gray-600 bg-gray-100',
    INFO: 'text-blue-600 bg-blue-100',
    WARNING: 'text-yellow-600 bg-yellow-100',
    ERROR: 'text-red-600 bg-red-100',
    FATAL: 'text-purple-600 bg-purple-100'
  }

  const filteredLogs = computed(() => {
    if (levelFilter.value === 'all') {
      return logs.value
    }
    return logs.value.filter(log => log.logLevel === levelFilter.value)
  })

  const useVirtualScroll = computed(() => filteredLogs.value.length > VIRTUAL_SCROLL_THRESHOLD)

  const virtualListRef = ref<HTMLElement | null>(null)

  const virtualizer = useVirtualizer(
    computed(() => ({
      count: filteredLogs.value.length,
      getScrollElement: () => virtualListRef.value,
      estimateSize: () => ROW_HEIGHT,
      overscan: 10
    }))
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
    levelFilter.value = (value === 'all' ? 'all' : String(value)) as LogLevel | 'all'
  }

  const handleBack = () => {
    if (execution.value) {
      router.push({ name: 'ExecutionList', params: { id: execution.value.workflowId } })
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
    newId => {
      if (newId) {
        fetchExecution()
        fetchLogs()
      }
    }
  )

  onMounted(() => {
    fetchExecution()
    fetchLogs()
  })
</script>

<template>
  <div class="p-6">
    <div class="flex items-center gap-4 mb-6">
      <Button variant="ghost" size="sm" @click="handleBack">
        <ArrowLeft class="w-4 h-4 mr-2" />
        返回执行列表
      </Button>
      <h1 class="text-2xl font-bold">执行详情</h1>
    </div>

    <div v-if="loading" class="text-center py-8 text-muted-foreground">加载中...</div>

    <template v-else-if="execution">
      <div class="border rounded-lg p-4 mb-6">
        <h2 class="text-lg font-semibold mb-4">基本信息</h2>
        <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <span class="text-sm text-muted-foreground">状态</span>
            <div class="mt-1">
              <Badge :variant="statusBadgeVariant[execution.status]">
                {{ statusLabel[execution.status] }}
              </Badge>
            </div>
          </div>
          <div>
            <span class="text-sm text-muted-foreground">版本号</span>
            <div class="mt-1 font-medium">v{{ execution.versionNumber }}</div>
          </div>
          <div>
            <span class="text-sm text-muted-foreground">执行者</span>
            <div class="mt-1 font-medium">{{ execution.executorName }}</div>
          </div>
          <div>
            <span class="text-sm text-muted-foreground">开始时间</span>
            <div class="mt-1 font-medium">{{ formatDateTime(execution.startTime) }}</div>
          </div>
          <div>
            <span class="text-sm text-muted-foreground">结束时间</span>
            <div class="mt-1 font-medium">{{ formatDateTime(execution.endTime) }}</div>
          </div>
          <div>
            <span class="text-sm text-muted-foreground">结果摘要</span>
            <div class="mt-1 font-medium">{{ execution.resultSummary || '-' }}</div>
          </div>
        </div>
        <Alert v-if="execution.errorMessage" variant="destructive" class="mt-4">
          <AlertCircle class="w-4 h-4" />
          <AlertDescription>
            <span class="font-medium">错误信息：</span>
            {{ execution.errorMessage }}
          </AlertDescription>
        </Alert>
      </div>

      <div class="border rounded-lg">
        <div class="flex items-center justify-between p-4 border-b">
          <h2 class="text-lg font-semibold">执行日志</h2>
          <div class="flex items-center gap-2">
            <Select :model-value="levelFilter" @update:model-value="handleLevelChange">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="日志级别" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="option in levelOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" :disabled="logsLoading" @click="fetchLogs">
              <RefreshCw :class="['w-4 h-4 mr-2', { 'animate-spin': logsLoading }]" />
              刷新
            </Button>
          </div>
        </div>

        <template v-if="useVirtualScroll">
          <div ref="virtualListRef" class="h-[500px] overflow-auto">
            <Table>
              <TableHeader class="sticky top-0 bg-background z-10">
                <TableRow>
                  <TableHead class="w-24">级别</TableHead>
                  <TableHead class="w-32">时间</TableHead>
                  <TableHead class="w-48">节点ID</TableHead>
                  <TableHead>消息</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-if="logsLoading">
                  <TableCell colspan="4" class="text-center py-8 text-muted-foreground"> 加载中... </TableCell>
                </TableRow>
                <TableRow v-else-if="filteredLogs.length === 0">
                  <TableCell colspan="4" class="text-center py-8 text-muted-foreground"> 暂无日志记录 </TableCell>
                </TableRow>
                <template v-else>
                  <tr style="height: 0;">
                    <td :colspan="4" :style="{ height: `${virtualItems[0]?.start ?? 0}px` }" />
                  </tr>
                  <TableRow
                    v-for="virtualItem in virtualItems"
                    :key="filteredLogs[virtualItem.index].id"
                    class="cursor-pointer hover:bg-muted/50 transition-colors"
                    @click="handleLogClick(filteredLogs[virtualItem.index])"
                  >
                    <TableCell>
                      <span :class="['px-2 py-0.5 rounded text-xs font-medium', levelColorClass[filteredLogs[virtualItem.index].logLevel]]">
                        {{ filteredLogs[virtualItem.index].logLevel }}
                      </span>
                    </TableCell>
                    <TableCell class="font-mono text-sm">{{ formatTimestamp(filteredLogs[virtualItem.index].logTime) }}</TableCell>
                    <TableCell class="font-mono text-sm truncate">{{ filteredLogs[virtualItem.index].nodeId }}</TableCell>
                    <TableCell class="text-sm">{{ filteredLogs[virtualItem.index].message }}</TableCell>
                  </TableRow>
                </template>
              </TableBody>
            </Table>
          </div>
        </template>

        <template v-else>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead class="w-24">级别</TableHead>
                <TableHead class="w-32">时间</TableHead>
                <TableHead class="w-48">节点ID</TableHead>
                <TableHead>消息</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-if="logsLoading">
                <TableCell colspan="4" class="text-center py-8 text-muted-foreground"> 加载中... </TableCell>
              </TableRow>
              <TableRow v-else-if="filteredLogs.length === 0">
                <TableCell colspan="4" class="text-center py-8 text-muted-foreground"> 暂无日志记录 </TableCell>
              </TableRow>
              <TableRow
                v-else
                v-for="log in filteredLogs"
                :key="log.id"
                class="cursor-pointer hover:bg-muted/50 transition-colors"
                @click="handleLogClick(log)"
              >
                <TableCell>
                  <span :class="['px-2 py-0.5 rounded text-xs font-medium', levelColorClass[log.logLevel]]">
                    {{ log.logLevel }}
                  </span>
                </TableCell>
                <TableCell class="font-mono text-sm">{{ formatTimestamp(log.logTime) }}</TableCell>
                <TableCell class="font-mono text-sm truncate">{{ log.nodeId }}</TableCell>
                <TableCell class="text-sm">{{ log.message }}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </template>
      </div>

      <LogDetailDialog
        :open="dialogOpen"
        :log="selectedLog"
        @update:open="handleDialogClose"
      />
    </template>
  </div>
</template>
