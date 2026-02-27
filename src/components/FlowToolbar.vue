<script setup lang="ts">
  import { ref } from 'vue'
  import { Button } from '@/components/ui/button'
  import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
  import { Save, Upload, Trash2, Play, ZoomIn, ZoomOut, Maximize, Square, FileText, Scissors, Map } from 'lucide-vue-next'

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
    miniMapVisible: boolean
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
    'toggle-mini-map': []
  }>()

  const isClearDialogOpen = ref(false)

  const handleClear = () => {
    emit('clear')
    isClearDialogOpen.value = false
  }
</script>

<template>
  <div class="flex items-center justify-between px-4 py-2 bg-white border-b border-gray-200 flex-shrink-0">
    <div class="flex items-center gap-1">
      <div class="flex items-center gap-1">
        <Button variant="outline" size="sm" @click="emit('save')" class="h-8 gap-1.5" title="保存流程">
          <Save class="h-4 w-4" />
          <span class="hidden sm:inline">保存</span>
        </Button>
        <Button variant="outline" size="sm" @click="emit('load')" class="h-8 gap-1.5" title="加载流程">
          <Upload class="h-4 w-4" />
          <span class="hidden sm:inline">加载</span>
        </Button>
      </div>

      <div class="w-px h-6 bg-gray-200 mx-2"></div>

      <Button variant="default" size="sm" @click="emit('run')" class="h-8 gap-1.5 bg-green-600 hover:bg-green-700" title="运行流程">
        <Play class="h-4 w-4" />
        <span>运行</span>
      </Button>

      <div class="w-px h-6 bg-gray-200 mx-2"></div>

      <div class="flex items-center gap-1">
        <Button variant="ghost" size="icon" @click="emit('zoom-in')" class="h-8 w-8" title="放大">
          <ZoomIn class="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" @click="emit('zoom-out')" class="h-8 w-8" title="缩小">
          <ZoomOut class="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" @click="emit('fit-view')" class="h-8 w-8" title="适应视图">
          <Maximize class="h-4 w-4" />
        </Button>
      </div>

      <div class="w-px h-6 bg-gray-200 mx-2"></div>

      <div class="flex items-center gap-1">
        <Button
          variant="outline"
          size="sm"
          @click="emit('toggle-selection-mode')"
          class="h-8 gap-1.5"
          :class="{ 'bg-blue-50 border-blue-500 text-blue-600': isSelectionMode }"
          title="框选模式"
        >
          <Square class="h-4 w-4" />
          <span class="hidden sm:inline">框选</span>
        </Button>
        <Button variant="ghost" size="icon" @click="emit('delete-selected')" class="h-8 w-8 text-gray-500 hover:text-red-600 hover:bg-red-50" title="删除选中">
          <Scissors class="h-4 w-4" />
        </Button>
      </div>

      <div class="w-px h-6 bg-gray-200 mx-2"></div>

      <Button
        variant="outline"
        size="sm"
        @click="emit('toggle-log-panel')"
        class="h-8 gap-1.5"
        :class="{ 'bg-blue-50 border-blue-500 text-blue-600': showLogPanel }"
        title="执行日志"
      >
        <FileText class="h-4 w-4" />
        <span class="hidden sm:inline">日志</span>
        <span v-if="stats.error > 0" class="ml-1 px-1.5 py-0.5 text-xs rounded-full bg-red-100 text-red-600">
          {{ stats.error }}
        </span>
        <span v-else-if="stats.warning > 0" class="ml-1 px-1.5 py-0.5 text-xs rounded-full bg-yellow-100 text-yellow-600">
          {{ stats.warning }}
        </span>
      </Button>

      <Button
        variant="outline"
        size="sm"
        @click="emit('toggle-mini-map')"
        class="h-8 gap-1.5"
        :class="{ 'bg-blue-50 border-blue-500 text-blue-600': miniMapVisible }"
        title="小地图"
      >
        <Map class="h-4 w-4" />
        <span class="hidden sm:inline">小地图</span>
      </Button>
    </div>

    <div class="flex items-center">
      <AlertDialog v-model:open="isClearDialogOpen">
        <AlertDialogTrigger as-child>
          <Button variant="ghost" size="icon" class="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50" title="清空画布">
            <Trash2 class="h-4 w-4" />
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
  </div>
</template>
