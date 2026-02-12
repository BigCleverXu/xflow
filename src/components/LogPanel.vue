<script setup lang="ts">
  import { ref, computed } from 'vue'
  import { useLogs } from '@/composables/useLogs'
  import type { LogLevel } from '@/types/log'
  import { Button } from '@/components/ui/button'
  import { Input } from '@/components/ui/input'
  import { FileText, Trash2, Search, Filter, Info, AlertTriangle, AlertCircle, Bug, X } from 'lucide-vue-next'

  const emit = defineEmits<{
    close: []
  }>()

  const { filteredLogs, stats, setLevelFilter, setSearchFilter, clearLogs, formatTimestamp } = useLogs()

  const selectedLevel = ref<LogLevel | ''>('')
  const searchQuery = ref('')

  const handleLevelChange = (event: Event) => {
    const target = event.target as HTMLSelectElement
    setLevelFilter(target.value as LogLevel | undefined)
  }

  const handleSearchInput = (event: Event) => {
    const target = event.target as HTMLInputElement
    setSearchFilter(target.value)
  }

  const handleClearLogs = () => {
    if (confirm('确定要清除所有日志吗？')) {
      clearLogs()
    }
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
      <div class="relative">
        <Filter class="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <select v-model="selectedLevel" class="pl-9 pr-8 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white" @change="handleLevelChange">
          <option value="">全部</option>
          <option value="INFO">INFO</option>
          <option value="WARNING">WARNING</option>
          <option value="ERROR">ERROR</option>
          <option value="DEBUG">DEBUG</option>
        </select>
      </div>
      <Button variant="ghost" size="icon-sm" @click="handleClearLogs" title="清除日志">
        <Trash2 class="h-4 w-4 text-gray-500" />
      </Button>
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
