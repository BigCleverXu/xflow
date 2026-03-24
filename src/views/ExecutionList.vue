<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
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
import { CheckCircle2, RefreshCw, Search, X } from 'lucide-vue-next'
import { Pagination } from '@/components/ui/pagination'
import { useExecutionList } from '@/composables/useExecutionList'
import ExecutionListItem from '@/components/execution/ExecutionListItem.vue'

const route = useRoute()

const workflowId = route.params.id as string

const {
  executions,
  loading,
  statusFilter,
  startTimeFilter,
  endTimeFilter,
  currentPage,
  total,
  pageSize,
  totalPages,
  statusOptions,
  hasActiveFilters,
  handleStatusChange,
  handleStartTimeChange,
  handleEndTimeChange,
  handleSearch,
  handleClearFilters,
  handleRowClick,
  handleBack,
  handlePageChange,
  formatExecDateTime,
  formatDuration,
  fetchExecutions,
  init,
} = useExecutionList({ workflowId })

onMounted(() => {
  init()
})

defineExpose({
  handlePageChange,
  handleRowClick,
  formatDuration,
})
</script>

<template>
  <div class="min-h-screen bg-background overflow-y-auto">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20">
      <div class="mb-8">
        <div
          class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div class="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              class="h-9 text-muted-foreground hover:text-foreground"
              @click="handleBack"
            >
              <ArrowLeft class="w-4 h-4 mr-2" />
              返回工作流列表
            </Button>
          </div>
        </div>
        <div class="mt-4">
          <h1 class="text-2xl font-semibold text-foreground tracking-tight">
            执行实例列表
          </h1>
          <p class="mt-1 text-sm text-muted-foreground">
            查看工作流的所有执行记录和状态
          </p>
        </div>
      </div>

      <div class="bg-card rounded-xl border shadow-sm overflow-hidden">
        <div class="p-4 border-b bg-muted/30">
          <div
            class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
          >
            <div class="flex flex-wrap items-center gap-3">
              <Select
                :model-value="statusFilter"
                @update:model-value="handleStatusChange"
              >
                <SelectTrigger class="w-36 h-9">
                  <SelectValue placeholder="状态筛选" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem
                    v-for="option in statusOptions"
                    :key="option.value"
                    :value="option.value"
                  >
                    {{ option.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
              <DatePicker
                v-model="startTimeFilter"
                placeholder="开始时间"
                class="w-48 h-9"
                @update:model-value="handleStartTimeChange"
              />
              <span class="text-muted-foreground text-sm">至</span>
              <DatePicker
                v-model="endTimeFilter"
                placeholder="结束时间"
                class="w-48 h-9"
                @update:model-value="handleEndTimeChange"
              />

              <Button
                v-if="hasActiveFilters"
                variant="ghost"
                size="sm"
                class="h-9 text-muted-foreground hover:text-foreground"
                @click="handleClearFilters"
              >
                <X class="w-4 h-4 mr-1" />
                清空筛选
              </Button>
            </div>
            <div class="flex gap-3">
              <Button
                variant="default"
                size="sm"
                class="h-9"
                :disabled="loading"
                @click="handleSearch"
              >
                <Search class="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                class="h-9"
                :disabled="loading"
                @click="fetchExecutions"
              >
                <RefreshCw :class="['w-4 h-4 ', { 'animate-spin': loading }]" />
              </Button>
            </div>
          </div>
        </div>

        <div class="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow class="bg-muted/50 hover:bg-muted/50">
                <TableHead class="font-medium text-muted-foreground"
                  >状态</TableHead
                >
                <TableHead class="font-medium text-muted-foreground"
                  >版本号</TableHead
                >
                <TableHead class="font-medium text-muted-foreground"
                  >执行者</TableHead
                >
                <TableHead class="font-medium text-muted-foreground"
                  >开始时间</TableHead
                >
                <TableHead class="font-medium text-muted-foreground"
                  >结束时间</TableHead
                >
                <TableHead class="font-medium text-muted-foreground"
                  >执行时长</TableHead
                >
                <TableHead class="font-medium text-muted-foreground"
                  >结果摘要</TableHead
                >
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-if="loading">
                <TableCell colspan="7" class="text-center py-12">
                  <div class="flex flex-col items-center gap-3">
                    <div
                      class="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"
                    ></div>
                    <span class="text-muted-foreground">加载中...</span>
                  </div>
                </TableCell>
              </TableRow>
              <TableRow v-else-if="executions.length === 0">
                <TableCell colspan="7" class="text-center py-12">
                  <div class="flex flex-col items-center gap-3">
                    <CheckCircle2 class="h-12 w-12 text-muted-foreground/50" />
                    <div class="text-center">
                      <p class="text-muted-foreground">暂无执行记录</p>
                      <p class="text-sm text-muted-foreground/70 mt-1">
                        该工作流尚未执行过
                      </p>
                    </div>
                  </div>
                </TableCell>
              </TableRow>
              <template v-else>
                <ExecutionListItem
                  v-for="execution in executions"
                  :key="execution.id"
                  :execution="execution"
                  :format-date-time="formatExecDateTime"
                  :format-duration="formatDuration"
                  @click="handleRowClick"
                />
              </template>
            </TableBody>
          </Table>
        </div>

        <div v-if="totalPages > 1" class="p-4 border-t bg-muted/20">
          <Pagination
            v-model="currentPage"
            v-model:page-size="pageSize"
            :total="total"
            @page-change="fetchExecutions"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { ArrowLeft } from 'lucide-vue-next'

export default {
  name: 'ExecutionList',
}
</script>
