<script setup lang="ts">
import { computed, ref, nextTick, watch } from 'vue';
import { useLogStore } from '@/stores/log';
import { storeToRefs } from 'pinia';
import { AlertCircle, Info, AlertTriangle, ChevronDown, Filter, Trash2 } from 'lucide-vue-next';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import type { LogLevel } from '@/types/model/log';

const logStore = useLogStore();

const { logs, stats, filter } = storeToRefs(logStore);
const { clearLogs, setLevelFilter, setSearchFilter, formatTimestamp } = logStore;

const logContainerRef = ref<HTMLElement | null>(null);
const autoScroll = ref(true);
const showClearConfirm = ref(false);

const LOG_LEVEL_CONFIG: Record<LogLevel, { icon: any; colorClass: string; bgClass: string }> = {
  INFO: {
    icon: Info,
    colorClass: 'text-blue-500',
    bgClass: 'bg-blue-50',
  },
  WARNING: {
    icon: AlertTriangle,
    colorClass: 'text-yellow-500',
    bgClass: 'bg-yellow-50',
  },
  ERROR: {
    icon: AlertCircle,
    colorClass: 'text-red-500',
    bgClass: 'bg-red-50',
  },
  DEBUG: {
    icon: Info,
    colorClass: 'text-gray-500',
    bgClass: 'bg-gray-50',
  },
};

const filteredLogs = computed(() => {
  let result = logs.value;

  if (filter.value.level) {
    result = result.filter((log) => log.level === filter.value.level);
  }

  if (filter.value.search && filter.value.search.trim()) {
    const keyword = filter.value.search.toLowerCase();
    result = result.filter(
      (log) =>
        log.message.toLowerCase().includes(keyword) ||
        (log.details && JSON.stringify(log.details).toLowerCase().includes(keyword))
    );
  }

  return result;
});

const scrollToBottom = async () => {
  if (!autoScroll.value || !logContainerRef.value) return;

  await nextTick();
  logContainerRef.value.scrollTop = logContainerRef.value.scrollHeight;
};

watch(
  () => logs.value.length,
  () => {
    scrollToBottom();
  }
);

const handleScroll = () => {
  if (!logContainerRef.value) return;

  const { scrollTop, scrollHeight, clientHeight } = logContainerRef.value;
  const isAtBottom = scrollHeight - scrollTop - clientHeight < 50;
  autoScroll.value = isAtBottom;
};

const scrollToLatest = () => {
  if (!logContainerRef.value) return;
  logContainerRef.value.scrollTop = logContainerRef.value.scrollHeight;
  autoScroll.value = true;
};

const formatTime = (timestamp: Date): string => {
  return formatTimestamp(timestamp);
};

const formatDetails = (details: any): string => {
  if (typeof details === 'string') return details;
  try {
    return JSON.stringify(details, null, 2);
  } catch {
    return String(details);
  }
};

const levelOptions = [
  { value: 'all', label: '全部级别' },
  { value: 'INFO', label: '信息' },
  { value: 'WARNING', label: '警告' },
  { value: 'ERROR', label: '错误' },
  { value: 'DEBUG', label: '调试' },
];

const handleLevelChange = (value: unknown) => {
  if (value === 'all' || value === null) {
    setLevelFilter(undefined);
  } else {
    setLevelFilter(String(value) as LogLevel);
  }
};

const handleSearchChange = (value: string | number) => {
  setSearchFilter(String(value) || undefined);
};

const handleClearConfirm = () => {
  clearLogs();
  showClearConfirm.value = false;
};
</script>

<template>
  <div class="log-panel h-full flex flex-col">
    <div class="flex items-center gap-2 p-3 border-b bg-gray-50/80 shrink-0">
      <div class="flex items-center gap-2 flex-1">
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
        <Button
          variant="ghost"
          size="icon-sm"
          class="h-7 w-7 text-muted-foreground hover:text-destructive"
          title="清空日志"
          @click="showClearConfirm = true"
        >
          <Trash2 class="w-4 h-4" />
        </Button>
      </div>
    </div>

    <AlertDialog :open="showClearConfirm" @update:open="showClearConfirm = $event">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>确认清空日志</AlertDialogTitle>
          <AlertDialogDescription>
            确定要清空所有日志记录吗？此操作不可撤销。
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>取消</AlertDialogCancel>
          <AlertDialogAction @click="handleClearConfirm">确认清空</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>

    <div
      ref="logContainerRef"
      class="flex-1 overflow-y-auto p-2 space-y-1"
      @scroll="handleScroll"
    >
      <div
        v-if="filteredLogs.length === 0"
        class="flex flex-col items-center justify-center h-full text-muted-foreground"
      >
        <Info class="w-8 h-8 mb-2 opacity-50" />
        <p class="text-sm">暂无日志记录</p>
      </div>

      <div
        v-for="log in filteredLogs"
        :key="log.id"
        :class="cn(
          'p-2 rounded-lg text-xs transition-colors',
          LOG_LEVEL_CONFIG[log.level].bgClass
        )"
      >
        <div class="flex items-start gap-2">
          <component
            :is="LOG_LEVEL_CONFIG[log.level].icon"
            :class="cn('w-4 h-4 mt-0.5 shrink-0', LOG_LEVEL_CONFIG[log.level].colorClass)"
          />
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 mb-1">
              <span class="text-muted-foreground font-mono">
                {{ formatTime(log.timestamp) }}
              </span>
              <span
                :class="cn(
                  'px-1.5 py-0.5 rounded text-xs font-medium',
                  LOG_LEVEL_CONFIG[log.level].colorClass
                )"
              >
                {{ log.level }}
              </span>
            </div>
            <p class="text-gray-800 break-all">{{ log.message }}</p>
            <pre
              v-if="log.details"
              class="mt-1 p-2 bg-gray-100 rounded text-xs overflow-x-auto font-mono text-gray-600"
            >{{ formatDetails(log.details) }}</pre>
          </div>
        </div>
      </div>
    </div>

    <div class="flex items-center justify-between px-3 py-2 border-t bg-gray-50/80 text-xs text-muted-foreground shrink-0">
      <div class="flex items-center gap-4">
        <span>共 {{ logs.length }} 条日志</span>
        <span v-if="filter.level">
          已过滤: {{ filteredLogs.length }} 条
        </span>
      </div>
      <div class="flex items-center gap-2">
        <span
          v-if="stats.error > 0"
          class="text-red-500"
        >
          {{ stats.error }} 错误
        </span>
        <span
          v-if="stats.warning > 0"
          class="text-yellow-500"
        >
          {{ stats.warning }} 警告
        </span>
      </div>
    </div>
  </div>
</template>
