<script setup lang="ts">
import { Copy } from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import { formatTimestamp17 } from '@/utils/dateUtils'
interface LogItemProps {
  log: any
  expanded: boolean
  copiedLogId: string | null
  levelConfig: any
  categoryConfig: any
}

const props = defineProps<LogItemProps>()

const emit = defineEmits<{
  (e: 'toggle'): void
  (e: 'copy'): void
}>()

const formatDetails = (details: any): string => {
  if (typeof details === 'string') return details
  try {
    return JSON.stringify(details, null, 2)
  } catch {
    return String(details)
  }
}

const getLevelConfig = (level: string) => {
  return props.levelConfig[level] || props.levelConfig.INFO
}

const getCategoryConfig = (category: string) => {
  return props.categoryConfig[category]
}
</script>

<template>
  <div
    :class="
      cn(
        'p-2 rounded-lg text-xs transition-colors cursor-pointer hover:brightness-[0.97]',
        getLevelConfig(log.level)?.bgClass,
        expanded && 'ring-1 ring-gray-300',
      )
    "
    @click="emit('toggle')"
  >
    <div class="flex items-start gap-2">
      <component
        :is="getLevelConfig(log.level)?.icon"
        :class="
          cn('w-4 h-4 mt-0.5 shrink-0', getLevelConfig(log.level)?.colorClass)
        "
      />
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2 mb-1 flex-wrap">
          <span class="text-muted-foreground font-mono">
            {{ formatTimestamp17(log.timestamp) }}
          </span>
          <span
            :class="
              cn(
                'px-1.5 py-0.5 rounded text-xs font-medium',
                getLevelConfig(log.level)?.colorClass,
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
                getCategoryConfig(log.category)?.colorClass ||
                  'text-gray-600 bg-gray-100',
              )
            "
          >
            {{ getCategoryConfig(log.category)?.label || log.category }}
          </span>

          <span
            v-if="log.executionTime !== undefined"
            class="ml-auto text-xs text-gray-500 font-mono"
          >
            {{ log.executionTime }}ms
          </span>
          <span
            :class="
              cn(
                'w-3 h-3 transition-transform',
                log.executionTime === undefined && 'ml-auto',
                expanded && 'rotate-90',
              )
            "
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </span>
        </div>
        <p class="text-gray-800 break-all">{{ log.message }}</p>
        <div
          v-if="expanded && log.details"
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
              @click.stop="emit('copy')"
            />
          </div>
          <pre class="whitespace-pre-wrap">{{
            formatDetails(log.details)
          }}</pre>
        </div>
        <div
          v-if="expanded && (log.source || log.traceId || log.tags?.length)"
          class="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground"
        >
          <span v-if="log.source">来源: {{ log.source }}</span>
          <span v-if="log.traceId">追踪ID: {{ log.traceId }}</span>
          <span v-if="log.tags?.length">标签: {{ log.tags.join(', ') }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
