<script setup lang="ts">
  import { Button } from '@/components/ui/button'
  import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
  import { Save, Upload, Trash2, Play, ZoomIn, ZoomOut, Maximize, MinusSquare, FileText, Square } from 'lucide-vue-next'

  interface LogStats {
    total: number
    error: number
    warning: number
    info: number
    debug: number
  }

  const props = defineProps<{
    showLogPanel: boolean
    isSelectionMode: boolean
    stats: LogStats
  }>()

  const emit = defineEmits<{
    save: []
    load: []
    clear: []
    run: []
    'zoom-in': []
    'zoom-out': []
    'fit-view': []
    'delete-selected': []
    'toggle-selection-mode': []
    'toggle-log-panel': []
  }>()

  const isClearDialogOpen = ref(false)

  const handleClear = () => {
    emit('clear')
    isClearDialogOpen.value = false
  }
</script>

<template>
  <div class="flex items-center p-3 bg-white border-b border-gray-200 gap-3 flex-shrink-0 flex-wrap">
    <div class="flex gap-2 pr-3 border-r border-gray-200">
      <Button variant="outline" size="sm" @click="emit('save')" class="gap-1.5" title="保存流程">
        <Save class="h-4 w-4" />
        <span>保存</span>
      </Button>
      <Button variant="outline" size="sm" @click="emit('load')" class="gap-1.5" title="加载流程">
        <Upload class="h-4 w-4" />
        <span>加载</span>
      </Button>
      <AlertDialog v-model:open="isClearDialogOpen">
        <AlertDialogTrigger as-child>
          <Button variant="outline" size="sm" class="gap-1.5" title="清空画布">
            <Trash2 class="h-4 w-4" />
            <span>清空</span>
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>清空画布</AlertDialogTitle>
            <AlertDialogDescription> 确定要清空画布吗？此操作将删除所有节点和连线，且无法撤销。 </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction @click="handleClear">确定</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
    <div class="flex gap-2 pr-3 border-r border-gray-200">
      <Button variant="default" size="sm" @click="emit('run')" class="gap-1.5" title="运行流程">
        <Play class="h-4 w-4" />
        <span>运行</span>
      </Button>
    </div>
    <div class="flex gap-2 pr-3 border-r border-gray-200">
      <Button variant="outline" size="icon-sm" @click="emit('zoom-in')" class="" title="放大">
        <ZoomIn class="h-4 w-4" />
      </Button>
      <Button variant="outline" size="icon-sm" @click="emit('zoom-out')" class="" title="缩小">
        <ZoomOut class="h-4 w-4" />
      </Button>
      <Button variant="outline" size="icon-sm" @click="emit('fit-view')" class="" title="适应视图">
        <Maximize class="h-4 w-4" />
      </Button>
    </div>
    <div class="flex gap-2">
      <Button variant="outline" size="icon-sm" @click="emit('delete-selected')" class="" title="删除选中">
        <MinusSquare class="h-4 w-4" />
      </Button>
    </div>
    <div class="flex gap-2 border-l border-gray-200 pl-3">
      <Button
        variant="outline"
        size="sm"
        @click="emit('toggle-selection-mode')"
        class="gap-1.5"
        :class="{ 'bg-blue-50 border-blue-500': isSelectionMode }"
        title="框选模式"
      >
        <Square class="h-4 w-4" :class="{ 'text-blue-500': isSelectionMode }" />
        <span :class="{ 'text-blue-500': isSelectionMode }">框选</span>
      </Button>
    </div>
    <div class="flex gap-2 border-l border-gray-200 pl-3">
      <Button
        variant="outline"
        size="sm"
        @click="emit('toggle-log-panel')"
        class="gap-1.5"
        :class="{ 'bg-blue-50 border-blue-500': showLogPanel }"
        title="执行日志"
      >
        <FileText class="h-4 w-4" :class="{ 'text-blue-500': showLogPanel }" />
        <span :class="{ 'text-blue-500': showLogPanel }">日志</span>
        <span v-if="stats.error > 0" class="px-1.5 py-0.5 text-xs rounded-full bg-red-100 text-red-600">
          {{ stats.error }}
        </span>
        <span v-else-if="stats.warning > 0" class="px-1.5 py-0.5 text-xs rounded-full bg-yellow-100 text-yellow-600">
          {{ stats.warning }}
        </span>
      </Button>
    </div>
  </div>
</template>
