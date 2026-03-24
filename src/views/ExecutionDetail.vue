<script setup lang="ts">
import { useExecutionDetail } from '@/composables/useExecutionDetail'
import LogDetailDialog from '@/components/logs-info/LogDetailDialog.vue'
import LogDetailItem from '@/components/logs-info/LogDetailItem.vue'
import { EXECUTION_STATUS_CONFIG } from '@/constants/executionStatus'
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
import { useVirtualizer } from '@tanstack/vue-virtual'
import { AlertCircle, ArrowLeft, FileText, RefreshCw } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()

const executionId = route.params.id as string

const {
  execution,
  loading,
  logsLoading,
  levelFilter,
  levelOptions,
  levelColorClass,
  filteredLogs,
  useVirtualScroll,
  ROW_HEIGHT,
  fetchExecution,
  fetchLogs,
  handleLevelChange,
  formatExecDateTime,
  handleLogClick,
} = useExecutionDetail({ executionId })

const dialogOpen = ref(false)
const selectedLog = ref<any | null>(null)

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

const onLogClick = (log: any) => {
  selectedLog.value = log
  dialogOpen.value = true
  handleLogClick(log)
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
  <div class="min-h-screen bg-background overflow-y-auto">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20">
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
                      EXECUTION_STATUS_CONFIG[execution.status].class,
                    ]"
                  >
                    {{ EXECUTION_STATUS_CONFIG[execution.status].label }}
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
                  {{ formatExecDateTime(execution.startTime) }}
                </div>
              </div>
              <div class="space-y-1">
                <span
                  class="text-xs font-medium text-muted-foreground uppercase tracking-wider"
                  >结束时间</span
                >
                <div class="mt-2 font-medium text-foreground text-sm">
                  {{ formatExecDateTime(execution.endTime) }}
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
                    <LogDetailItem
                      v-for="virtualItem in virtualItems"
                      :key="filteredLogs[virtualItem.index].id"
                      :log="filteredLogs[virtualItem.index]"
                      :level-color-class="levelColorClass"
                      @click="onLogClick"
                    />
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
                  <LogDetailItem
                    v-for="log in filteredLogs"
                    v-else
                    :key="log.id"
                    :log="log"
                    :level-color-class="levelColorClass"
                    @click="onLogClick"
                  />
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
