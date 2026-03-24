<script setup lang="ts">
import { EXECUTION_STATUS_CONFIG } from '@/constants/executionStatus'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import type { WorkflowExecution } from '@/types/api/index'
import { TableCell, TableRow } from '@/components/ui/table'
interface ExecutionListItemProps {
  execution: WorkflowExecution
  formatDateTime: (timestamp: string | undefined | null) => string
  formatDuration: (execution: WorkflowExecution) => string
}

defineProps<ExecutionListItemProps>()

defineEmits<{
  (e: 'click', execution: WorkflowExecution): void
}>()
</script>

<template>
  <TableRow
    class="cursor-pointer group transition-colors hover:bg-muted/50"
    @click="$emit('click', execution)"
  >
    <TableCell>
      <span
        :class="[
          'inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border',
          EXECUTION_STATUS_CONFIG[execution.status].class,
        ]"
      >
        {{ EXECUTION_STATUS_CONFIG[execution.status].label }}
      </span>
    </TableCell>
    <TableCell>
      <span
        class="inline-flex items-center px-2 py-0.5 rounded-md bg-primary/10 text-primary text-sm font-medium"
      >
        v{{ execution.versionNumber }}
      </span>
    </TableCell>
    <TableCell class="text-foreground">{{ execution.executorName }}</TableCell>
    <TableCell class="text-muted-foreground text-sm">{{
      formatDateTime(execution.startTime)
    }}</TableCell>
    <TableCell class="text-muted-foreground text-sm">{{
      formatDateTime(execution.endTime)
    }}</TableCell>
    <TableCell class="text-muted-foreground text-sm font-mono">{{
      formatDuration(execution)
    }}</TableCell>
    <TableCell class="max-w-xs">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger as-child>
            <span class="text-muted-foreground text-sm truncate block">{{
              execution.resultSummary || '-'
            }}</span>
          </TooltipTrigger>
          <TooltipContent
            v-if="execution.resultSummary"
            class="max-w-xs break-words"
          >
            <p>{{ execution.resultSummary }}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </TableCell>
  </TableRow>
</template>
