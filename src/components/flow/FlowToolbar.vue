<script setup lang="ts">
import { ref, computed } from 'vue'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from '@/components/ui/tooltip'
import {
  BrushCleaning,
  Download,
  Eraser,
  FileText,
  Grid3x3,
  Map,
  Maximize,
  Play,
  Square,
  SquareDashedMousePointer,
  ZoomIn,
  ZoomOut,
} from 'lucide-vue-next'
import type { Component } from 'vue'
import FlowNodeLibraryPanel from './FlowNodeLibraryPanel.vue'

interface LogStats {
  total: number
  error: number
  warning: number
  info: number
  debug: number
}

interface NodeCategory {
  id: string
  name: string
  color: string
  nodes: Array<{
    type: string
    description?: string
  }>
}

const props = defineProps<{
  showLogPanel: boolean
  isSelectionMode: boolean
  miniMapVisible: boolean
  stats: LogStats
  nodeLibraryOpen?: boolean
  categories: NodeCategory[]
  searchKeyword?: string
  isRunning?: boolean
  isLayouting?: boolean
  isExporting?: boolean
  getNodeLabel: (type: string, description?: string) => string
  getNodeIcon: (type: string) => Component
}>()

const emit = defineEmits<{
  clear: []
  run: []
  stop: []
  'zoom-in': []
  'zoom-out': []
  'fit-view': []
  'delete-selected': []
  'toggle-selection-mode': []
  'toggle-log-panel': []
  'toggle-mini-map': []
  'auto-layout': []
  'export-snapshot': []
  'update:nodeLibraryOpen': [value: boolean]
  'update:searchKeyword': [value: string]
  'node-dragstart': [event: DragEvent, nodeType: string]
}>()

const isClearDialogOpen = ref(false)
const nodeLibraryOpen = computed({
  get: () => props.nodeLibraryOpen ?? false,
  set: (value) => emit('update:nodeLibraryOpen', value),
})

const handleClear = () => {
  emit('clear')
  isClearDialogOpen.value = false
}

const handleSearchKeywordUpdate = (value: string) => {
  emit('update:searchKeyword', value)
}

const handleNodeDragStart = (event: DragEvent, nodeType: string) => {
  emit('node-dragstart', event, nodeType)
}
</script>

<template>
  <div
    class="flex items-center justify-between px-4 py-2.5 bg-white border-b border-gray-200 shrink-0"
  >
    <div class="flex items-center gap-2">
      <FlowNodeLibraryPanel
        v-model:open="nodeLibraryOpen"
        :categories="categories"
        :search-keyword="searchKeyword"
        :get-node-label="getNodeLabel"
        :get-node-icon="getNodeIcon"
        @update:search-keyword="handleSearchKeywordUpdate"
        @node-dragstart="handleNodeDragStart"
      />

      <div class="w-px h-6 bg-gray-200"></div>

      <TooltipProvider :delay-duration="300">
        <div class="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="icon"
                class="h-9 w-9 rounded-md text-gray-600 hover:text-gray-900 hover:bg-white hover:shadow-sm"
                @click="emit('zoom-in')"
              >
                <ZoomIn class="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top" align="center"> 放大 </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="icon"
                class="h-9 w-9 rounded-md text-gray-600 hover:text-gray-900 hover:bg-white hover:shadow-sm"
                @click="emit('zoom-out')"
              >
                <ZoomOut class="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top" align="center"> 缩小 </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="icon"
                class="h-9 w-9 rounded-md text-gray-600 hover:text-gray-900 hover:bg-white hover:shadow-sm"
                @click="emit('fit-view')"
              >
                <Maximize class="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top" align="center">
              适应视图
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="sm"
                class="h-9 gap-1.5 px-3 rounded-md text-sm font-medium"
                :class="{
                  'bg-white text-gray-900 shadow-sm': isSelectionMode,
                  'text-gray-600 hover:text-gray-900 hover:bg-white hover:shadow-sm':
                    !isSelectionMode,
                }"
                @click="emit('toggle-selection-mode')"
              >
                <SquareDashedMousePointer class="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top" align="center">
              框选模式
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="sm"
                class="h-9 gap-1.5 px-3 rounded-md text-sm font-medium text-gray-600 hover:text-red-600 hover:bg-white hover:shadow-sm"
                @click="emit('delete-selected')"
              >
                <Eraser class="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top" align="center">
              删除选中
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="sm"
                class="h-9 gap-1.5 px-3 rounded-md text-sm font-medium relative"
                :class="{
                  'bg-white text-gray-900 shadow-sm': showLogPanel,
                  'text-gray-600 hover:text-gray-900 hover:bg-white hover:shadow-sm':
                    !showLogPanel,
                }"
                @click="emit('toggle-log-panel')"
              >
                <FileText class="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top" align="center">
              执行日志
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="sm"
                class="h-9 gap-1.5 px-3 rounded-md text-sm font-medium"
                :class="{
                  'bg-white text-gray-900 shadow-sm': miniMapVisible,
                  'text-gray-600 hover:text-gray-900 hover:bg-white hover:shadow-sm':
                    !miniMapVisible,
                }"
                @click="emit('toggle-mini-map')"
              >
                <Map class="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top" align="center"> 小地图 </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="sm"
                class="h-9 gap-1.5 px-3 rounded-md text-sm font-medium"
                :class="{
                  'bg-white text-gray-900 shadow-sm': isLayouting,
                  'text-gray-600 hover:text-gray-900 hover:bg-white hover:shadow-sm':
                    !isLayouting,
                }"
                :disabled="isLayouting || isRunning"
                @click="emit('auto-layout')"
              >
                <Grid3x3
                  class="h-4 w-4"
                  :class="{ 'animate-spin': isLayouting }"
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top" align="center">
              自动布局
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="sm"
                class="h-9 gap-1.5 px-3 rounded-md text-sm font-medium"
                :class="{
                  'bg-white text-gray-900 shadow-sm': isExporting,
                  'text-gray-600 hover:text-gray-900 hover:bg-white hover:shadow-sm':
                    !isExporting,
                }"
                :disabled="isExporting || isLayouting || isRunning"
                @click="emit('export-snapshot')"
              >
                <Download class="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top" align="center">
              导出图片
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger as-child>
              <div>
                <AlertDialog v-model:open="isClearDialogOpen">
                  <AlertDialogTrigger as-child>
                    <Button
                      variant="ghost"
                      size="icon"
                      class="h-9 gap-1.5 px-3 rounded-md text-sm font-medium text-gray-600 hover:text-red-600 hover:bg-white hover:shadow-sm"
                    >
                      <BrushCleaning class="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>清空画布</AlertDialogTitle>
                      <AlertDialogDescription>
                        确定要清空画布吗？此操作将删除所有节点和连线，且无法撤销。
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>取消</AlertDialogCancel>
                      <AlertDialogAction @click="handleClear"
                        >确定</AlertDialogAction
                      >
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </TooltipTrigger>
            <TooltipContent side="top" align="center">
              清空画布
            </TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
    </div>

    <div class="flex items-center gap-3">
      <Alert
        variant="warning"
        class="py-1.5 px-3 border-amber-300 bg-amber-50 max-w-md"
      >
        <AlertDescription class="text-xs text-amber-800 font-medium">
          执行前请先保存更改，然后点击"运行"按钮。
        </AlertDescription>
      </Alert>

      <Button
        v-if="isRunning"
        variant="default"
        size="sm"
        class="h-9 px-4 gap-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-all"
        title="停止流程"
        @click="emit('stop')"
      >
        <Square class="h-4 w-4 fill-current" />
        <span>停止</span>
      </Button>
      <Button
        v-else
        variant="default"
        size="sm"
        class="h-9 px-4 gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold transition-all"
        title="运行流程"
        @click="emit('run')"
      >
        <Play class="h-4 w-4 fill-current" />
        <span>运行</span>
      </Button>
    </div>
  </div>
</template>
