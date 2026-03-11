<script setup lang="ts">
  import { workflowExecutionApi } from '@/api/workflow-execution'
  import { Badge } from '@/components/ui/badge'
  import { Button } from '@/components/ui/button'
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
  import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
  import type { ExecutionStatus, WorkflowExecution } from '@/types/api/index'
  import { ArrowLeft, RefreshCw } from 'lucide-vue-next'
  import { computed, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { toast } from 'vue-sonner'
  import { formatTimestamp17, fromTimestamp17 } from '@/utils/dateUtils'

  const route = useRoute()
  const router = useRouter()

  const workflowId = route.params.id as string
  const executions = ref<WorkflowExecution[]>([])
  const loading = ref(false)
  const statusFilter = ref<ExecutionStatus | 'all'>('all')
  const currentPage = ref(1)
  const pageSize = ref(10)
  const total = ref(0)

  const statusOptions: { value: ExecutionStatus | 'all'; label: string }[] = [
    { value: 'all', label: '全部状态' },
    { value: 'pending', label: '待执行' },
    { value: 'running', label: '执行中' },
    { value: 'completed', label: '已完成' },
    { value: 'failed', label: '失败' },
    { value: 'cancelled', label: '已取消' }
  ]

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

  const fetchExecutions = async () => {
    loading.value = true
    try {
      const params: any = {
        workflowId,
        page: currentPage.value,
        limit: pageSize.value
      }
      if (statusFilter.value !== 'all') {
        params.status = statusFilter.value
      }
      const response = await workflowExecutionApi.list(params)
      if (response.code === 0) {
        executions.value = response.data.items
        total.value = response.data.total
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
    statusFilter.value = (value === 'all' ? 'all' : String(value)) as ExecutionStatus | 'all'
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
      const end = execution.endTime ? fromTimestamp17(execution.endTime).getTime() : Date.now()
      const durationMs = end - start
      if (durationMs < 0 || isNaN(durationMs)) return '-'

      const seconds = Math.floor(durationMs / 1000)
      const minutes = Math.floor(seconds / 60)
      const hours = Math.floor(minutes / 60)

      if (hours > 0) {
        return `${hours}小时${minutes % 60}分${seconds % 60}秒`
      } else if (minutes > 0) {
        return `${minutes}分${seconds % 60}秒`
      } else {
        return `${seconds}秒`
      }
    } catch {
      return '-'
    }
  }

  watch(
    () => route.params.id,
    newId => {
      if (newId) {
        currentPage.value = 1
        fetchExecutions()
      }
    }
  )

  onMounted(() => {
    fetchExecutions()
  })
</script>

<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center gap-4">
        <Button variant="ghost" size="sm" @click="handleBack">
          <ArrowLeft class="w-4 h-4 mr-2" />
          返回工作流列表
        </Button>
        <h1 class="text-2xl font-bold">执行实例列表</h1>
      </div>
      <div class="flex items-center gap-2">
        <Select :model-value="statusFilter" @update:model-value="handleStatusChange">
          <SelectTrigger class="w-32">
            <SelectValue placeholder="状态筛选" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem v-for="option in statusOptions" :key="option.value" :value="option.value">
              {{ option.label }}
            </SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" :disabled="loading" @click="fetchExecutions">
          <RefreshCw :class="['w-4 h-4 mr-2', { 'animate-spin': loading }]" />
          刷新
        </Button>
      </div>
    </div>

    <div class="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>状态</TableHead>
            <TableHead>版本号</TableHead>
            <TableHead>执行者</TableHead>
            <TableHead>开始时间</TableHead>
            <TableHead>结束时间</TableHead>
            <TableHead>执行时长</TableHead>
            <TableHead>结果摘要</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-if="loading">
            <TableCell colspan="7" class="text-center py-8 text-muted-foreground"> 加载中... </TableCell>
          </TableRow>
          <TableRow v-else-if="executions.length === 0">
            <TableCell colspan="7" class="text-center py-8 text-muted-foreground"> 暂无执行记录 </TableCell>
          </TableRow>
          <TableRow v-else v-for="execution in executions" :key="execution.id" class="cursor-pointer hover:bg-muted/50" @click="handleRowClick(execution)">
            <TableCell>
              <Badge :variant="statusBadgeVariant[execution.status]">
                {{ statusLabel[execution.status] }}
              </Badge>
            </TableCell>
            <TableCell>v{{ execution.versionNumber }}</TableCell>
            <TableCell>{{ execution.executorName }}</TableCell>
            <TableCell>{{ formatDateTime(execution.startTime) }}</TableCell>
            <TableCell>{{ formatDateTime(execution.endTime) }}</TableCell>
            <TableCell>{{ formatDuration(execution) }}</TableCell>
            <TableCell class="max-w-xs truncate">{{ execution.resultSummary || '-' }}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <div v-if="totalPages > 1" class="mt-4 flex items-center justify-center gap-2">
      <Button variant="outline" size="sm" :disabled="currentPage === 1" @click="handlePageChange(currentPage - 1)">
        上一页
      </Button>
      <div class="flex items-center gap-1">
        <Button v-for="page in visiblePages" :key="page" :variant="page === currentPage ? 'default' : 'outline'" size="sm" @click="handlePageChange(page)">
          {{ page }}
        </Button>
      </div>
      <Button variant="outline" size="sm" :disabled="currentPage === totalPages" @click="handlePageChange(currentPage + 1)">
        下一页
      </Button>
    </div>
  </div>
</template>
