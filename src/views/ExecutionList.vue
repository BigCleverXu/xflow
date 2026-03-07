<script setup lang="ts">
  import { workflowExecutionApi } from '@/api/workflow-execution'
  import { Badge } from '@/components/ui/badge'
  import { Button } from '@/components/ui/button'
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
  import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
  import type { ExecutionStatus, WorkflowExecution } from '@/types/api/index'
  import { ArrowLeft, RefreshCw } from 'lucide-vue-next'
  import { onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { toast } from 'vue-sonner'

  const route = useRoute()
  const router = useRouter()

  const workflowId = route.params.id as string
  const executions = ref<WorkflowExecution[]>([])
  const loading = ref(false)
  const statusFilter = ref<ExecutionStatus | 'all'>('all')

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

  const fetchExecutions = async () => {
    loading.value = true
    try {
      const params: any = { workflowId }
      if (statusFilter.value !== 'all') {
        params.status = statusFilter.value
      }
      const response = await workflowExecutionApi.list(params)
      if (response.code === 0) {
        executions.value = response.data.items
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
    fetchExecutions()
  }

  const handleRowClick = (execution: WorkflowExecution) => {
    router.push({ name: 'ExecutionDetail', params: { id: execution.id } })
  }

  const handleBack = () => {
    router.push({ name: 'WorkflowList' })
  }

  const formatDateTime = (date: string | undefined) => {
    if (!date) return '-'
    return new Date(date).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }

  watch(
    () => route.params.id,
    newId => {
      if (newId) {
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
            <TableHead>结果摘要</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-if="loading">
            <TableCell colspan="6" class="text-center py-8 text-muted-foreground"> 加载中... </TableCell>
          </TableRow>
          <TableRow v-else-if="executions.length === 0">
            <TableCell colspan="6" class="text-center py-8 text-muted-foreground"> 暂无执行记录 </TableCell>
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
            <TableCell class="max-w-xs truncate">{{ execution.resultSummary || '-' }}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  </div>
</template>
