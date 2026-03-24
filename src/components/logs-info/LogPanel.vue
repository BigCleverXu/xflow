<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowLeftToLine,
  ArrowRightToLine,
  Filter,
  Info,
} from 'lucide-vue-next'
import { useLogPanel } from '@/composables/useLogPanel'
import LogItem from './LogItem.vue'

const props = defineProps<{
  instanceId?: string
}>()

const {
  logs,
  stats,
  filter,
  categoryStats,
  pagination,
  loading,
  logContainerRef,
  copiedLogId,
  currentTimeRange,
  enableVirtualScroll,
  visibleLogs,
  totalHeight,
  offsetY,
  totalPages,
  LOG_LEVEL_CONFIG_LOCAL,
  CATEGORY_CONFIG,
  handleScroll,
  scrollToLatest,
  handleLevelChange,
  handleCategoryChange,
  handleSearchChange,
  handleTimeRangeChange,
  toggleLogExpand,
  isLogExpanded,
  copyLogToClipboard,
  handleClearFilters,
  handlePageChange,
  handleLimitChange,
} = useLogPanel(props.instanceId)

const levelOptions = [
  { value: 'all', label: '全部级别' },
  { value: 'INFO', label: '信息' },
  { value: 'WARNING', label: '警告' },
  { value: 'ERROR', label: '错误' },
  { value: 'DEBUG', label: '调试' },
  { value: 'FATAL', label: '致命' },
]

const categoryOptions = [
  { value: 'all', label: '全部分类' },
  { value: 'SYSTEM', label: '系统' },
  { value: 'EXECUTION', label: '执行' },
]

const timeRangeOptions = [
  { value: 'all', label: '全部时间' },
  { value: '1h', label: '最近1小时' },
  { value: '6h', label: '最近6小时' },
  { value: '24h', label: '最近24小时' },
  { value: '7d', label: '最近7天' },
]
</script>

<template>
  <div class="log-panel h-full flex flex-col">
    <div class="flex items-center gap-2 p-3 border-b bg-gray-50/80 shrink-0">
      <div class="flex items-center gap-2 flex-1 flex-wrap">
        <Filter class="w-4 h-4 text-muted-foreground" />
        <Input
          :model-value="filter.search || ''"
          placeholder="搜索日志..."
          class="h-8 w-40 text-xs"
          @update:model-value="handleSearchChange"
        />
        <Select
          :model-value="filter.level || 'all'"
          @update:model-value="handleLevelChange"
        >
          <SelectTrigger class="h-8 w-24 text-xs">
            <SelectValue placeholder="级别" />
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
        <Select
          :model-value="filter.category || 'all'"
          @update:model-value="handleCategoryChange"
        >
          <SelectTrigger class="h-8 w-24 text-xs">
            <SelectValue placeholder="分类" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem
              v-for="option in categoryOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </SelectItem>
          </SelectContent>
        </Select>
        <Select
          :model-value="currentTimeRange"
          @update:model-value="handleTimeRangeChange"
        >
          <SelectTrigger class="h-8 w-28 text-xs">
            <Calendar class="w-3 h-3 mr-1" />
            <SelectValue placeholder="时间范围" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem
              v-for="option in timeRangeOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </SelectItem>
          </SelectContent>
        </Select>
        <Button
          v-if="
            filter.level || filter.category || filter.search || filter.startTime
          "
          variant="ghost"
          size="sm"
          class="h-8 text-xs text-muted-foreground"
          @click="handleClearFilters"
        >
          清除筛选
        </Button>
      </div>

      <div class="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon-sm"
          class="h-7 w-7"
          title="滚动到最新"
          @click="scrollToLatest"
        >
          <ChevronDown class="w-4 h-4" />
        </Button>
      </div>
    </div>

    <div
      ref="logContainerRef"
      class="flex-1 overflow-y-auto p-2"
      :class="enableVirtualScroll ? 'relative' : 'space-y-1'"
      @scroll="handleScroll"
    >
      <div
        v-if="logs.length === 0"
        class="flex flex-col items-center justify-center h-full text-muted-foreground"
      >
        <Info class="w-8 h-8 mb-2 opacity-50" />
        <p class="text-sm">暂无日志记录</p>
      </div>

      <template v-else-if="enableVirtualScroll">
        <div :style="{ height: `${totalHeight}px`, position: 'relative' }">
          <div
            :style="{
              position: 'absolute',
              top: `${offsetY}px`,
              left: 0,
              right: 0,
            }"
            class="space-y-1"
          >
            <LogItem
              v-for="log in visibleLogs"
              :key="log.id"
              :log="log"
              :expanded="isLogExpanded(log.id)"
              :copied-log-id="copiedLogId"
              :level-config="LOG_LEVEL_CONFIG_LOCAL"
              :category-config="CATEGORY_CONFIG"
              @toggle="toggleLogExpand(log.id)"
              @copy="copyLogToClipboard(log)"
            />
          </div>
        </div>
      </template>

      <template v-else>
        <LogItem
          v-for="log in logs"
          :key="log.id"
          :log="log"
          :expanded="isLogExpanded(log.id)"
          :copied-log-id="copiedLogId"
          :level-config="LOG_LEVEL_CONFIG_LOCAL"
          :category-config="CATEGORY_CONFIG"
          @toggle="toggleLogExpand(log.id)"
          @copy="copyLogToClipboard(log)"
        />
      </template>
    </div>

    <div
      v-if="pagination.total > 0"
      class="border-t bg-gray-50/80 shrink-0 px-3 py-2"
    >
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2 text-xs text-muted-foreground">
          <span>第 {{ pagination.page }} / {{ totalPages }} 页</span>
          <span>|</span>
          <span>共 {{ pagination.total }} 条</span>
          <span>|</span>
          <span>每页</span>
          <Select
            :model-value="String(pagination.limit)"
            @update:model-value="handleLimitChange"
          >
            <SelectTrigger class="h-6 w-16 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="20">20</SelectItem>
              <SelectItem value="50">50</SelectItem>
              <SelectItem value="100">100</SelectItem>
            </SelectContent>
          </Select>
          <span>条</span>
        </div>
        <div class="flex items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            class="h-6 w-6 p-0"
            :disabled="pagination.page <= 1 || loading"
            @click="handlePageChange(1)"
          >
            <ArrowLeftToLine class="w-3 h-3" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            class="h-6 w-6 p-0"
            :disabled="pagination.page <= 1 || loading"
            @click="handlePageChange(pagination.page - 1)"
          >
            <ChevronLeft class="w-3 h-3" />
          </Button>
          <span class="px-2 text-xs min-w-[60px] text-center"
            >{{ pagination.page }} / {{ totalPages }}</span
          >
          <Button
            variant="outline"
            size="sm"
            class="h-6 w-6 p-0"
            :disabled="pagination.page >= totalPages || loading"
            @click="handlePageChange(pagination.page + 1)"
          >
            <ChevronRight class="w-3 h-3" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            class="h-6 w-6 p-0"
            :disabled="pagination.page >= totalPages || loading"
            @click="handlePageChange(totalPages)"
          >
            <ArrowRightToLine class="w-3 h-3" />
          </Button>
        </div>
      </div>
    </div>

    <div class="border-t bg-gray-50/80 shrink-0">
      <div class="flex items-center gap-4 px-3 py-1.5">
        <span v-if="categoryStats.system > 0" class="text-slate-600">
          <span class="font-medium">{{ categoryStats.system }}</span> 系统
        </span>
        <span v-if="categoryStats.execution > 0" class="text-green-600">
          <span class="font-medium">{{ categoryStats.execution }}</span> 执行
        </span>
        <span v-if="categoryStats.uncategorized > 0" class="text-gray-500">
          <span class="font-medium">{{ categoryStats.uncategorized }}</span>
          未分类
        </span>
        <span v-if="stats.debug > 0" class="text-gray-500">
          <span class="font-medium">{{ stats.debug }}</span> 调试
        </span>
        <span v-if="stats.info > 0" class="text-blue-500">
          <span class="font-medium">{{ stats.info }}</span> 信息
        </span>
        <span v-if="stats.warning > 0" class="text-yellow-500">
          <span class="font-medium">{{ stats.warning }}</span> 警告
        </span>
        <span v-if="stats.error > 0" class="text-red-500">
          <span class="font-medium">{{ stats.error }}</span> 错误
        </span>
        <span v-if="stats.fatal > 0" class="text-purple-600">
          <span class="font-medium">{{ stats.fatal }}</span> 致命
        </span>
      </div>
    </div>
  </div>
</template>
