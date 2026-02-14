<script setup lang="ts">
  import { ref, watch } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useLogStore } from '@/stores/log'
  import type { LogLevel } from '@/types/model/log'
  import { Button } from '@/components/ui/button'
  import { Input } from '@/components/ui/input'
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
  import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
  import { FileText, Trash2, Search, Filter, Info, AlertTriangle, AlertCircle, Bug } from 'lucide-vue-next'

  const emit = defineEmits<{
    close: []
  }>()

  const logStore = useLogStore()
  const { filteredLogs, stats } = storeToRefs(logStore)
  const { setLevelFilter, setSearchFilter, clearLogs, formatTimestamp } = logStore

  const selectedLevel = ref<string>('ALL')
  const searchQuery = ref('')
  const isClearDialogOpen = ref(false)

  watch(selectedLevel, newValue => {
    setLevelFilter(newValue === 'ALL' ? undefined : (newValue as LogLevel))
  })

  const handleSearchInput = (event: Event) => {
    const target = event.target as HTMLInputElement
    setSearchFilter(target.value)
  }

  const handleClearLogs = () => {
    clearLogs()
    isClearDialogOpen.value = false
  }

  const getLevelIcon = (level: LogLevel) => {
    switch (level) {
      case 'INFO':
        return Info
      case 'WARNING':
        return AlertTriangle
      case 'ERROR':
        return AlertCircle
      case 'DEBUG':
        return Bug
      default:
        return FileText
    }
  }

  const getLevelClass = (level: LogLevel) => {
    switch (level) {
      case 'INFO':
        return 'text-blue-500 bg-blue-50 border-blue-200'
      case 'WARNING':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200'
      case 'ERROR':
        return 'text-red-500 bg-red-50 border-red-200'
      case 'DEBUG':
        return 'text-gray-500 bg-gray-50 border-gray-200'
      default:
        return 'text-gray-500 bg-gray-50 border-gray-200'
    }
  }

  const scrollContainer = ref<HTMLElement | null>(null)

  const handleScroll = () => {
    if (scrollContainer.value) {
      const { scrollTop, scrollHeight, clientHeight } = scrollContainer.value
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 50
    }
  }
</script>

<template>
  <div class="flex flex-col h-full">
    <div class="flex items-center gap-3 p-3 border-b border-gray-200 bg-gray-50">
      <div class="relative flex-1">
        <Search class="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input v-model="searchQuery" type="text" placeholder="搜索日志..." class="pl-9 pr-4 py-2 text-sm" @input="handleSearchInput" />
      </div>
      <Select v-model="selectedLevel">
        <SelectTrigger class="w-[140px] pl-9 relative">
          <Filter class="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <SelectValue placeholder="全部" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">全部</SelectItem>
          <SelectItem value="INFO">INFO</SelectItem>
          <SelectItem value="WARNING">WARNING</SelectItem>
          <SelectItem value="ERROR">ERROR</SelectItem>
          <SelectItem value="DEBUG">DEBUG</SelectItem>
        </SelectContent>
      </Select>
      <AlertDialog v-model:open="isClearDialogOpen">
        <AlertDialogTrigger as-child>
          <Button variant="ghost" size="icon-sm" title="清除日志">
            <Trash2 class="h-4 w-4 text-gray-500" />
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>清除日志</AlertDialogTitle>
            <AlertDialogDescription> 确定要清除所有日志吗？此操作无法撤销。 </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction @click="handleClearLogs">确定</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>

    <div ref="scrollContainer" class="flex-1 overflow-y-auto p-4 space-y-2" @scroll="handleScroll">
      <div v-if="filteredLogs.length === 0" class="flex flex-col items-center justify-center h-full text-gray-400">
        <FileText class="h-12 w-12 mb-2" />
        <p class="text-sm">暂无日志</p>
      </div>

      <div v-for="log in filteredLogs" :key="log.id" class="flex gap-3 p-2 rounded-lg border transition-all hover:shadow-sm" :class="getLevelClass(log.level)">
        <div class="flex-shrink-0">
          <component :is="getLevelIcon(log.level)" class="h-4 w-4" />
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 mb-1">
            <span class="font-mono text-xs opacity-70">
              {{ formatTimestamp(log.timestamp) }}
            </span>
            <span class="font-semibold text-xs px-1.5 py-0.5 rounded bg-white/50">
              {{ log.level }}
            </span>
          </div>
          <p class="text-sm break-words">{{ log.message }}</p>
          <div v-if="log.details" class="mt-1">
            <pre class="text-xs overflow-x-auto bg-white/30 p-2 rounded">{{ JSON.stringify(log.details, null, 2) }}</pre>
          </div>
        </div>
      </div>
    </div>

    <div class="flex items-center justify-between p-2 border-t border-gray-200 bg-gray-50 text-xs text-gray-500">
      <span>显示 {{ filteredLogs.length }} / {{ stats.total }} 条日志</span>
      <span>自动滚动：开启</span>
    </div>
  </div>
</template>
