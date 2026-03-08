<template>
  <div v-if="progress" class="execution-progress">
    <div class="progress-header">
      <div class="flex items-center justify-between mb-2">
        <span class="text-sm font-medium">执行进度</span>
        <Badge :variant="statusVariant">
          {{ statusLabel }}
        </Badge>
      </div>

      <div class="progress-bar-container">
        <div class="progress-bar" :style="{ width: `${progress.percentage}%` }" :class="progressBarClass"></div>
      </div>

      <div class="flex items-center justify-between mt-1 text-xs text-muted-foreground">
        <span>{{ progress.completedNodes }} / {{ progress.totalNodes }} 节点</span>
        <span>{{ progress.percentage.toFixed(1) }}%</span>
      </div>
    </div>

    <div v-if="progress.currentNodeId && progress.status === 'running'" class="current-node mt-3">
      <div class="text-xs text-muted-foreground mb-1">当前执行节点</div>
      <div class="flex items-center gap-2">
        <Loader2 class="h-4 w-4 animate-spin text-blue-500" />
        <span class="text-sm font-medium">{{ progress.currentNodeText || progress.currentNodeId }}</span>
      </div>
    </div>

    <div v-if="progress.errorMessage" class="error-message mt-3">
      <Alert variant="destructive">
        <AlertCircle class="h-4 w-4" />
        <AlertDescription class="text-sm">
          {{ progress.errorMessage }}
        </AlertDescription>
      </Alert>
    </div>

    <div v-if="logs.length > 0" class="execution-logs mt-4">
      <div class="flex items-center justify-between mb-2">
        <span class="text-sm font-medium">执行日志</span>
        <Button variant="ghost" size="sm" @click="toggleLogsExpanded">
          {{ logsExpanded ? '收起' : '展开' }}
          <ChevronDown :class="['h-4 w-4 ml-1', { 'rotate-180': logsExpanded }]" />
        </Button>
      </div>

      <div v-show="logsExpanded" class="logs-container">
        <div v-for="log in logs" :key="log.id" class="log-item" :class="getLogItemClass(log.status)">
          <div class="flex items-start gap-2">
            <CheckCircle v-if="log.status === 'completed'" class="h-4 w-4 text-green-500 mt-0.5" />
            <AlertCircle v-else-if="log.status === 'error'" class="h-4 w-4 text-red-500 mt-0.5" />
            <Circle v-else class="h-4 w-4 text-blue-500 mt-0.5" />

            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2">
                <span class="text-sm font-medium truncate">{{ log.nodeText || log.nodeId }}</span>
                <Badge :variant="getLogStatusVariant(log.status)" class="text-xs">
                  {{ getLogStatusLabel(log.status) }}
                </Badge>
              </div>

              <div class="text-xs text-muted-foreground mt-0.5">
                {{ log.nodeType }}
                <span v-if="log.duration" class="ml-2">耗时: {{ log.duration }}ms</span>
              </div>

              <div v-if="log.errorMessage" class="text-xs text-red-600 mt-1">
                {{ log.errorMessage }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed } from 'vue'
  import { Badge } from '@/components/ui/badge'
  import { Button } from '@/components/ui/button'
  import { Alert, AlertDescription } from '@/components/ui/alert'
  import { Loader2, AlertCircle, CheckCircle, Circle, ChevronDown } from 'lucide-vue-next'
  import type { ExecutionProgressDto, NodeExecutionLogDto, ExecutionStatus } from '@/types/api/index'

  const props = defineProps<{
    progress: ExecutionProgressDto | null
    logs: NodeExecutionLogDto[]
  }>()

  const logsExpanded = ref(true)

  const statusVariant = computed(() => {
    if (!props.progress) return 'secondary'
    const variants: Record<ExecutionStatus, 'warning' | 'info' | 'success' | 'error' | 'secondary'> = {
      pending: 'warning',
      running: 'info',
      completed: 'success',
      failed: 'error',
      cancelled: 'secondary'
    }
    return variants[props.progress.status]
  })

  const statusLabel = computed(() => {
    if (!props.progress) return ''
    const labels: Record<ExecutionStatus, string> = {
      pending: '待执行',
      running: '执行中',
      completed: '已完成',
      failed: '失败',
      cancelled: '已取消'
    }
    return labels[props.progress.status]
  })

  const progressBarClass = computed(() => {
    if (!props.progress) return 'bg-blue-500'
    if (props.progress.status === 'completed') return 'bg-green-500'
    if (props.progress.status === 'failed') return 'bg-red-500'
    if (props.progress.status === 'cancelled') return 'bg-gray-500'
    return 'bg-blue-500'
  })

  const getLogItemClass = (status: string) => {
    return {
      'bg-green-50 border-green-200': status === 'completed',
      'bg-red-50 border-red-200': status === 'error',
      'bg-blue-50 border-blue-200': status === 'started'
    }
  }

  const getLogStatusVariant = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
      started: 'default',
      completed: 'secondary',
      error: 'destructive'
    }
    return variants[status] || 'secondary'
  }

  const getLogStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      started: '执行中',
      completed: '已完成',
      error: '错误'
    }
    return labels[status] || status
  }

  const toggleLogsExpanded = () => {
    logsExpanded.value = !logsExpanded.value
  }
</script>

<style scoped>
  .execution-progress {
    padding: 12px;
    background: white;
    border-radius: 8px;
    border: 1px solid #e5e7eb;
  }

  .progress-bar-container {
    width: 100%;
    height: 8px;
    background: #f3f4f6;
    border-radius: 4px;
    overflow: hidden;
  }

  .progress-bar {
    height: 100%;
    transition: width 0.3s ease;
    border-radius: 4px;
  }

  .logs-container {
    max-height: 300px;
    overflow-y: auto;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
  }

  .log-item {
    padding: 8px 12px;
    border-bottom: 1px solid #e5e7eb;
  }

  .log-item:last-child {
    border-bottom: none;
  }
</style>
