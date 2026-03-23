<script setup lang="ts">
import { computed, ref } from 'vue'
import { toast } from 'vue-sonner'
import { ChevronDown, ChevronRight, X, Copy } from 'lucide-vue-next'
import type { WorkflowExecutionLog, LogLevel } from '@/types/api/index'
import Button from '@/components/ui/button/Button.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { formatTimestamp17 } from '@/utils/dateUtils'

const props = defineProps<{
  open: boolean
  log: WorkflowExecutionLog | null
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()

const dialogOpen = computed({
  get: () => props.open,
  set: (value: boolean) => emit('update:open', value),
})

const metadataExpanded = ref(false)

const levelColorClass: Record<LogLevel, string> = {
  DEBUG: 'text-gray-600 bg-gray-100',
  INFO: 'text-blue-600 bg-blue-100',
  WARNING: 'text-yellow-600 bg-yellow-100',
  ERROR: 'text-red-600 bg-red-100',
  FATAL: 'text-purple-600 bg-purple-100',
}

const formatTimestamp = (timestamp: string | undefined) => {
  if (!timestamp) return '-'
  try {
    return formatTimestamp17(timestamp)
  } catch {
    return '-'
  }
}

const formatJson = (data: Record<string, any> | undefined): string => {
  if (!data) return '{}'
  try {
    return JSON.stringify(data, null, 2)
  } catch {
    return '{}'
  }
}

const toggleMetadata = () => {
  metadataExpanded.value = !metadataExpanded.value
}

const hasExtendedFields = computed(() => {
  if (!props.log) return false
  return !!(
    props.log.operatorId ||
    props.log.instanceId ||
    props.log.category ||
    props.log.source ||
    props.log.traceId ||
    props.log.tags?.length ||
    props.log.executionTime ||
    props.log.metadata
  )
})

const formatLogContent = (log: WorkflowExecutionLog): string => {
  const lines: string[] = []

  lines.push('=== 日志详情 ===')
  lines.push('')
  lines.push('【基础信息】')
  lines.push(`日志ID: ${log.id}`)
  lines.push(`执行ID: ${log.executionId}`)
  lines.push(`日志级别: ${log.logLevel}`)
  lines.push(`日志时间: ${formatTimestamp(log.logTime)}`)
  lines.push(`节点ID: ${log.nodeId || '-'}`)
  lines.push(`节点类型: ${log.nodeType || '-'}`)
  lines.push('')
  lines.push('【消息内容】')
  lines.push(log.message)

  if (hasExtendedFields.value) {
    lines.push('')
    lines.push('【扩展信息】')
    if (log.operatorId) lines.push(`操作者ID: ${log.operatorId}`)
    if (log.instanceId) lines.push(`实例ID: ${log.instanceId}`)
    if (log.category) lines.push(`分类: ${log.category}`)
    if (log.source) lines.push(`来源: ${log.source}`)
    if (log.traceId) lines.push(`追踪ID: ${log.traceId}`)
    if (log.executionTime !== undefined)
      lines.push(`执行耗时: ${log.executionTime}ms`)
    if (log.tags?.length) lines.push(`标签: ${log.tags.join(', ')}`)
  }

  if (log.metadata && Object.keys(log.metadata).length > 0) {
    lines.push('')
    lines.push('【元数据】')
    lines.push(formatJson(log.metadata))
  }

  return lines.join('\n')
}

const handleCopy = async () => {
  if (!props.log) return

  const content = formatLogContent(props.log)

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(content)
      toast.success('日志内容已复制到剪贴板')
    } else {
      const textArea = document.createElement('textarea')
      textArea.value = content
      textArea.style.position = 'fixed'
      textArea.style.left = '-9999px'
      textArea.style.top = '-9999px'
      document.body.appendChild(textArea)
      textArea.focus()
      textArea.select()
      const successful = document.execCommand('copy')
      document.body.removeChild(textArea)
      if (successful) {
        toast.success('日志内容已复制到剪贴板')
      } else {
        toast.error('复制失败，请手动复制')
      }
    }
  } catch {
    toast.error('复制失败，请手动复制')
  }
}

const handleClose = () => {
  dialogOpen.value = false
}
</script>

<template>
  <Dialog v-model:open="dialogOpen">
    <DialogContent class="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
      <DialogHeader class="shrink-0">
        <div class="flex items-center justify-between">
          <DialogTitle>日志详情</DialogTitle>
          <div class="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              class="h-8 w-8 p-0"
              title="复制日志内容"
              @click="handleCopy"
            >
              <Copy class="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              class="h-8 w-8 p-0"
              @click="handleClose"
            >
              <X class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </DialogHeader>

      <div v-if="log" class="flex-1 overflow-y-auto space-y-4 pr-2">
        <div class="space-y-3">
          <h3 class="text-sm font-medium text-muted-foreground">基础信息</h3>
          <div class="grid grid-cols-2 gap-3 text-sm">
            <div class="space-y-1">
              <span class="text-muted-foreground">日志ID</span>
              <div class="font-mono text-xs break-all">{{ log.id }}</div>
            </div>
            <div class="space-y-1">
              <span class="text-muted-foreground">执行ID</span>
              <div class="font-mono text-xs break-all">
                {{ log.executionId }}
              </div>
            </div>
            <div class="space-y-1">
              <span class="text-muted-foreground">日志级别</span>
              <div>
                <span
                  :class="[
                    'px-2 py-0.5 rounded text-xs font-medium',
                    levelColorClass[log.logLevel],
                  ]"
                >
                  {{ log.logLevel }}
                </span>
              </div>
            </div>
            <div class="space-y-1">
              <span class="text-muted-foreground">日志时间</span>
              <div class="font-mono">{{ formatTimestamp(log.logTime) }}</div>
            </div>
            <div class="space-y-1">
              <span class="text-muted-foreground">节点ID</span>
              <div class="font-mono text-xs break-all">
                {{ log.nodeId || '-' }}
              </div>
            </div>
            <div class="space-y-1">
              <span class="text-muted-foreground">节点类型</span>
              <div>{{ log.nodeType || '-' }}</div>
            </div>
          </div>
        </div>

        <div class="space-y-2">
          <h3 class="text-sm font-medium text-muted-foreground">消息内容</h3>
          <div
            class="rounded-md border bg-muted/50 p-3 text-sm break-words max-h-40 overflow-y-auto"
          >
            {{ log.message }}
          </div>
        </div>

        <div v-if="hasExtendedFields" class="space-y-3">
          <h3 class="text-sm font-medium text-muted-foreground">扩展信息</h3>
          <div class="grid grid-cols-2 gap-3 text-sm">
            <div v-if="log.operatorId" class="space-y-1">
              <span class="text-muted-foreground">操作者ID</span>
              <div class="font-mono text-xs break-all">
                {{ log.operatorId }}
              </div>
            </div>
            <div v-if="log.instanceId" class="space-y-1">
              <span class="text-muted-foreground">实例ID</span>
              <div class="font-mono text-xs break-all">
                {{ log.instanceId }}
              </div>
            </div>
            <div v-if="log.category" class="space-y-1">
              <span class="text-muted-foreground">分类</span>
              <div>{{ log.category }}</div>
            </div>
            <div v-if="log.source" class="space-y-1">
              <span class="text-muted-foreground">来源</span>
              <div>{{ log.source }}</div>
            </div>
            <div v-if="log.traceId" class="space-y-1">
              <span class="text-muted-foreground">追踪ID</span>
              <div class="font-mono text-xs break-all">{{ log.traceId }}</div>
            </div>
            <div v-if="log.executionTime !== undefined" class="space-y-1">
              <span class="text-muted-foreground">执行耗时</span>
              <div>{{ log.executionTime }}ms</div>
            </div>
          </div>

          <div v-if="log.tags?.length" class="space-y-1">
            <span class="text-sm text-muted-foreground">标签</span>
            <div class="flex flex-wrap gap-1">
              <Badge
                v-for="tag in log.tags"
                :key="tag"
                variant="outline"
                class="text-xs"
              >
                {{ tag }}
              </Badge>
            </div>
          </div>
        </div>

        <div
          v-if="log.metadata && Object.keys(log.metadata).length > 0"
          class="space-y-2"
        >
          <Button
            variant="ghost"
            size="sm"
            class="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors p-0 h-auto"
            @click="toggleMetadata"
          >
            <ChevronRight v-if="!metadataExpanded" class="h-4 w-4" />
            <ChevronDown v-else class="h-4 w-4" />
            元数据
          </Button>
          <div
            v-show="metadataExpanded"
            class="rounded-md border bg-muted/30 overflow-hidden"
          >
            <pre
              class="p-3 text-xs font-mono overflow-x-auto max-h-60 overflow-y-auto"
              >{{ formatJson(log.metadata) }}</pre
            >
          </div>
        </div>
      </div>
    </DialogContent>
  </Dialog>
</template>
