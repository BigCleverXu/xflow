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

  const statusBadgeConfig: Record<ExecutionStatus, { variant: string; class: string }> = {
    pending: { variant: 'warning', class: 'bg-warning/10 text-warning border-warning/20' },
    running: { variant: 'info', class: 'bg-primary/10 text-primary border-primary/20' },
    completed: { variant: 'success', class: 'bg-success/10 text-success border-success/20' },
    failed: { variant: 'error', class: 'bg-error/10 text-error border-error/20' },
    cancelled: { variant: 'secondary', class: 'bg-muted text-muted-foreground border-border' }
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

      const seconds = durationMs / 1000
      return `${seconds.toFixed(3)}s`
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
  <div class="min-h-screen bg-background">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="mb-8">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div class="flex items-center gap-4">
            <Button variant="ghost" size="sm" class="h-9 text-muted-foreground hover:text-foreground" @click="handleBack">
              <ArrowLeft class="w-4 h-4 mr-2" />
              返回工作流列表
            </Button>
          </div>
        </div>
        <div class="mt-4">
          <h1 class="text-2xl font-semibold text-foreground tracking-tight">执行实例列表</h1>
          <p class="mt-1 text-sm text-muted-foreground">查看工作流的所有执行记录和状态</p>
        </div>
      </div>

      <div class="bg-card rounded-xl border shadow-sm overflow-hidden">
        <div class="p-4 border-b bg-muted/30">
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div class="flex items-center gap-3">
              <Select :model-value="statusFilter" @update:model-value="handleStatusChange">
                <SelectTrigger class="w-36 h-9">
                  <SelectValue placeholder="状态筛选" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="option in statusOptions" :key="option.value" :value="option.value">
                    {{ option.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" size="sm" class="h-9" :disabled="loading" @click="fetchExecutions">
              <RefreshCw :class="['w-4 h-4 mr-2', { 'animate-spin': loading }]" />
              刷新
            </Button>
          </div>
        </div>

        <div class="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow class="bg-muted/50 hover:bg-muted/50">
                <TableHead class="font-medium text-muted-foreground">状态</TableHead>
                <TableHead class="font-medium text-muted-foreground">版本号</TableHead>
                <TableHead class="font-medium text-muted-foreground">执行者</TableHead>
                <TableHead class="font-medium text-muted-foreground">开始时间</TableHead>
                <TableHead class="font-medium text-muted-foreground">结束时间</TableHead>
                <TableHead class="font-medium text-muted-foreground">执行时长</TableHead>
                <TableHead class="font-medium text-muted-foreground">结果摘要</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-if="loading">
                <TableCell colspan="7" class="text-center py-12">
                  <div class="flex flex-col items-center gap-3">
                    <div class="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
                    <span class="text-muted-foreground">加载中...</span>
                  </div>
                </TableCell>
              </TableRow>
              <TableRow v-else-if="executions.length === 0">
                <TableCell colspan="7" class="text-center py-12">
                  <div class="flex flex-col items-center gap-3">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 text-muted-foreground/50" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/>
                      <path d="m9 12 2 2 4-4"/>
                    </svg>
                    <div class="text-center">
                      <p class="text-muted-foreground">暂无执行记录</p>
                      <p class="text-sm text-muted-foreground/70 mt-1">该工作流尚未执行过</p>
                    </div>
                  </div>
                </TableCell>
              </TableRow>
              <TableRow 
                v-else 
                v-for="execution in executions" 
                :key="execution.id" 
                class="cursor-pointer group transition-colors hover:bg-muted/50"
                @click="handleRowClick(execution)"
              >
                <TableCell>
                  <span :class="['inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border', statusBadgeConfig[execution.status].class]">
                    {{ statusLabel[execution.status] }}
                  </span>
                </TableCell>
                <TableCell>
                  <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-primary/10 text-primary text-sm font-medium">
                    v{{ execution.versionNumber }}
                  </span>
                </TableCell>
                <TableCell class="text-foreground">{{ execution.executorName }}</TableCell>
                <TableCell class="text-muted-foreground text-sm">{{ formatDateTime(execution.startTime) }}</TableCell>
                <TableCell class="text-muted-foreground text-sm">{{ formatDateTime(execution.endTime) }}</TableCell>
                <TableCell class="text-muted-foreground text-sm font-mono">{{ formatDuration(execution) }}</TableCell>
                <TableCell class="max-w-xs">
                  <span class="text-muted-foreground text-sm truncate block" :title="execution.resultSummary || ''">{{ execution.resultSummary || '-' }}</span>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <div v-if="totalPages > 1" class="p-4 border-t bg-muted/20">
          <div class="flex items-center justify-between">
            <p class="text-sm text-muted-foreground">
              共 <span class="font-medium text-foreground">{{ total }}</span> 条记录
            </p>
            <div class="flex items-center gap-2">
              <Button variant="outline" size="sm" class="h-8" :disabled="currentPage === 1" @click="handlePageChange(currentPage - 1)">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m15 18-6-6 6-6"/>
                </svg>
                上一页
              </Button>
              <div class="flex items-center gap-1">
                <Button v-for="page in visiblePages" :key="page" :variant="page === currentPage ? 'default' : 'outline'" size="sm" class="h-8 w-8 p-0" @click="handlePageChange(page)">
                  {{ page }}
                </Button>
              </div>
              <Button variant="outline" size="sm" class="h-8" :disabled="currentPage === totalPages" @click="handlePageChange(currentPage + 1)">
                下一页
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m9 18 6-6-6-6"/>
                </svg>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
