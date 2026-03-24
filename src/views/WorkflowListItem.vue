<script setup lang="ts">
import Button from '@/components/ui/button/Button.vue'
import { TableCell, TableRow } from '@/components/ui/table'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { Eye, FileText, Pencil, Trash2 } from 'lucide-vue-next'
import type { Workflow } from '@/types/api/index'
import { formatDateTime } from '@/utils/dateUtils'

defineProps<{
  workflow: Workflow
}>()

const emit = defineEmits<{
  edit: [id: string]
  viewLogs: [id: string]
  viewExecutionInfo: [workflow: Workflow]
  delete: [workflow: Workflow]
}>()
</script>

<template>
  <TableRow class="group transition-colors hover:bg-muted/50">
    <TableCell class="font-medium text-foreground">{{
      workflow.name
    }}</TableCell>
    <TableCell class="max-w-xs">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger as-child>
            <span class="text-muted-foreground truncate block">{{
              workflow.description || '-'
            }}</span>
          </TooltipTrigger>
          <TooltipContent
            v-if="workflow.description"
            class="max-w-xs break-words"
          >
            <p>{{ workflow.description }}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </TableCell>
    <TableCell>
      <span
        class="inline-flex items-center px-2 py-0.5 rounded-md bg-primary/10 text-primary text-sm font-medium"
      >
        v{{ workflow.currentVersion }}
      </span>
    </TableCell>
    <TableCell>
      <span
        v-if="workflow.latestPublishedVersion"
        class="inline-flex items-center px-2 py-0.5 rounded-md bg-success/10 text-success text-sm font-medium"
      >
        v{{ workflow.latestPublishedVersion }}
      </span>
      <span v-else class="text-muted-foreground">-</span>
    </TableCell>
    <TableCell class="text-muted-foreground text-sm">{{
      formatDateTime(workflow.createdAt)
    }}</TableCell>
    <TableCell class="text-muted-foreground text-sm">{{
      formatDateTime(workflow.updatedAt)
    }}</TableCell>
    <TableCell class="text-muted-foreground text-sm">
      <span v-if="workflow.latestPublishedAt">{{
        formatDateTime(workflow.latestPublishedAt)
      }}</span>
      <span v-else class="text-muted-foreground">-</span>
    </TableCell>
    <TableCell class="text-right">
      <TooltipProvider>
        <div
          class="flex justify-end gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
        >
          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="sm"
                class="h-8 text-primary hover:text-primary hover:bg-primary/10"
                @click="emit('edit', workflow.id)"
              >
                <Pencil class="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>编辑</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="sm"
                class="h-8 text-primary hover:text-primary hover:bg-primary/10"
                @click="emit('viewLogs', workflow.id)"
              >
                <FileText class="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>日志</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="sm"
                class="h-8 text-primary hover:text-primary hover:bg-primary/10"
                @click="emit('viewExecutionInfo', workflow)"
              >
                <Eye class="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>查看执行信息</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="sm"
                class="h-8 text-primary hover:text-primary hover:bg-primary/10"
                @click="emit('delete', workflow)"
              >
                <Trash2 class="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>删除</TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
    </TableCell>
  </TableRow>
</template>
