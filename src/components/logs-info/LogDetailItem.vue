<script setup lang="ts">
import type { LogLevel, WorkflowExecutionLog } from '@/types/api/index'
import { formatTimestamp17 } from '@/utils/dateUtils'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { TableCell, TableRow } from '@/components/ui/table'

defineProps<{
  log: WorkflowExecutionLog
  levelColorClass: Record<LogLevel, string>
}>()

const emit = defineEmits<{
  click: [log: WorkflowExecutionLog]
}>()

const formatLogTimestamp = (timestamp: string) => {
  if (!timestamp) return '-'
  try {
    return formatTimestamp17(timestamp, 'HH:mm:ss.SSS')
  } catch {
    return '-'
  }
}

const handleClick = (log: WorkflowExecutionLog) => {
  emit('click', log)
}
</script>

<template>
  <TableRow
    class="cursor-pointer group transition-colors hover:bg-muted/50"
    @click="handleClick(log)"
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
    <TableCell class="font-mono text-sm text-muted-foreground">
      {{ formatLogTimestamp(log.logTime) }}
    </TableCell>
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
    <TableCell class="text-sm text-foreground">{{ log.message }}</TableCell>
  </TableRow>
</template>
