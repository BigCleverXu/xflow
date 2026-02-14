<script setup lang="ts">
  import { ref, watch, computed } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useLogStore } from '@/stores/log'
  import type { LogLevel, LogEntryDetails } from '@/types/model/log'
  import { Button } from '@/components/ui/button'
  import { Input } from '@/components/ui/input'
  import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
  import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
  import { FileText, Trash2, Search, Filter, Info, AlertTriangle, AlertCircle, Bug, ChevronDown, ChevronRight, Copy, Check } from 'lucide-vue-next'

  const emit = defineEmits<{
    close: []
  }>()

  const logStore = useLogStore()
  const { filteredLogs, stats } = storeToRefs(logStore)
  const { setLevelFilter, setSearchFilter, clearLogs, formatTimestamp } = logStore

  const selectedLevel = ref<string>('ALL')
  const searchQuery = ref('')
  const isClearDialogOpen = ref(false)
  const expandedLogs = ref<Set<string>>(new Set())
  const copiedLogs = ref<Set<string>>(new Set())

  watch(selectedLevel, newValue => {
    setLevelFilter(newValue === 'ALL' ? undefined : (newValue as LogLevel))
  })

  const handleSearchInput = (event: Event) => {
    const target = event.target as HTMLInputElement
    setSearchFilter(target.value)
  }

  const handleClearLogs = () => {
    clearLogs()
    expandedLogs.value.clear()
    copiedLogs.value.clear()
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
        return 'text-blue-600 bg-blue-50 border-blue-200'
      case 'WARNING':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200'
      case 'ERROR':
        return 'text-red-600 bg-red-50 border-red-200'
      case 'DEBUG':
        return 'text-gray-600 bg-gray-50 border-gray-200'
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200'
    }
  }

  const scrollContainer = ref<HTMLElement | null>(null)

  const handleScroll = () => {
    if (scrollContainer.value) {
      const { scrollTop, scrollHeight, clientHeight } = scrollContainer.value
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 50
    }
  }

  const toggleLogExpansion = (logId: string) => {
    if (expandedLogs.value.has(logId)) {
      expandedLogs.value.delete(logId)
    } else {
      expandedLogs.value.add(logId)
    }
  }

  const isLogExpanded = (logId: string) => {
    return expandedLogs.value.has(logId)
  }

  const copyLogDetails = async (logId: string, details: LogEntryDetails) => {
    try {
      const jsonString = JSON.stringify(details, null, 2)
      await navigator.clipboard.writeText(jsonString)
      copiedLogs.value.add(logId)
      setTimeout(() => {
        copiedLogs.value.delete(logId)
      }, 2000)
    } catch (error) {
      console.error('复制失败:', error)
    }
  }

  const hasInputOutput = (details: LogEntryDetails) => {
    return details.inputData !== undefined || details.outputData !== undefined
  }

  const highlightJson = (json: string) => {
    return json
      .replace(/"([^"]+)"\s*:/g, '<span class="text-blue-600">"$1"</span>:')
      .replace(/:\s*("[^"]+")/g, ': <span class="text-green-600">$1</span>')
      .replace(/:\s*(\d+)/g, ': <span class="text-purple-600">$1</span>')
      .replace(/:\s*(true|false|null)/g, ': <span class="text-orange-600">$1</span>')
  }

  const formatDuration = (duration: number) => {
    if (duration < 1000) {
      return `${duration}ms`
    } else {
      return `${(duration / 1000).toFixed(2)}s`
    }
  }
</script>

<template>
  <div class="flex flex-col h-full bg-gray-50">
    <div class="flex items-center gap-3 p-3 border-b border-gray-200 bg-white shadow-sm">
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
          <Button variant="ghost" size="icon-sm" title="清除日志" class="hover:bg-gray-100">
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

    <div ref="scrollContainer" class="flex-1 overflow-y-auto p-4 space-y-3" @scroll="handleScroll">
      <div v-if="filteredLogs.length === 0" class="flex flex-col items-center justify-center h-full text-gray-400">
        <FileText class="h-12 w-12 mb-2" />
        <p class="text-sm">暂无日志</p>
      </div>

      <div v-for="log in filteredLogs" :key="log.id" class="rounded-lg border shadow-sm transition-all duration-200 hover:shadow-md" :class="getLevelClass(log.level)">
        <div class="flex items-start gap-3 p-4">
          <div class="flex-shrink-0 mt-0.5">
            <component :is="getLevelIcon(log.level)" class="h-5 w-5" />
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2 mb-2">
              <span class="font-mono text-xs text-gray-500">
                {{ formatTimestamp(log.timestamp) }}
              </span>
              <span class="font-semibold text-xs px-2 py-0.5 rounded-full bg-white/70 shadow-sm">
                {{ log.level }}
              </span>
              <button 
                v-if="log.details && hasInputOutput(log.details)" 
                @click="toggleLogExpansion(log.id)"
                class="flex-shrink-0 p-1 rounded hover:bg-white/50 transition-colors"
                title="展开/折叠详情"
              >
                <component :is="isLogExpanded(log.id) ? ChevronDown : ChevronRight" class="h-4 w-4" />
              </button>
              <button 
                v-if="log.details" 
                @click="copyLogDetails(log.id, log.details)"
                class="flex-shrink-0 p-1 rounded hover:bg-white/50 transition-colors"
                title="复制详情"
              >
                <component :is="copiedLogs.has(log.id) ? Check : Copy" class="h-4 w-4" />
              </button>
            </div>
            <p class="text-sm font-medium break-words">{{ log.message }}</p>
            
            <!-- 简洁信息 -->
            <div v-if="log.details && !isLogExpanded(log.id)" class="mt-2 text-xs text-gray-600">
              <template v-if="log.details.inputData">
                <span class="inline-block px-2 py-0.5 rounded bg-white/50 mr-2 mb-1">入参: {{ typeof log.details.inputData }}</span>
              </template>
              <template v-if="log.details.outputData">
                <span class="inline-block px-2 py-0.5 rounded bg-white/50 mr-2 mb-1">出参: {{ typeof log.details.outputData }}</span>
              </template>
              <template v-if="log.details.duration">
                <span class="inline-block px-2 py-0.5 rounded bg-white/50 mr-2 mb-1">耗时: {{ formatDuration(log.details.duration) }}</span>
              </template>
            </div>
            
            <!-- 展开详情 -->
            <div v-if="log.details && isLogExpanded(log.id)" class="mt-2 space-y-3">
              <div v-if="log.details.inputData" class="bg-white/70 rounded-lg p-3">
                <div class="flex items-center justify-between mb-2 text-xs font-semibold text-gray-700">
                  <span>输入数据</span>
                  <span class="text-gray-500">{{ typeof log.details.inputData }}</span>
                </div>
                <pre class="text-xs overflow-x-auto whitespace-pre-wrap break-words"><code v-html="highlightJson(JSON.stringify(log.details.inputData, null, 2))"></code></pre>
              </div>
              <div v-if="log.details.outputData" class="bg-white/70 rounded-lg p-3">
                <div class="flex items-center justify-between mb-2 text-xs font-semibold text-gray-700">
                  <span>输出数据</span>
                  <span class="text-gray-500">{{ typeof log.details.outputData }}</span>
                </div>
                <pre class="text-xs overflow-x-auto whitespace-pre-wrap break-words"><code v-html="highlightJson(JSON.stringify(log.details.outputData, null, 2))"></code></pre>
              </div>
              <div v-if="log.details.duration" class="text-xs text-gray-600">
                <span>执行时间: {{ formatDuration(log.details.duration) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="flex items-center justify-between p-3 border-t border-gray-200 bg-white shadow-inner text-xs text-gray-500">
      <span>显示 {{ filteredLogs.length }} / {{ stats.total }} 条日志</span>
      <span>自动滚动：开启</span>
    </div>
  </div>
</template>

<style scoped>
  pre {
    font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
    line-height: 1.4;
  }
  
  code {
    font-family: inherit;
  }
  
  @media (max-width: 640px) {
    .space-y-3 {
      gap: 2;
    }
    
    .p-4 {
      padding: 3;
    }
    
    .text-sm {
      font-size: 0.75rem;
    }
    
    .text-xs {
      font-size: 0.6875rem;
    }
  }
</style>
