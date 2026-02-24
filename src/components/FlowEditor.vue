<script setup lang="ts">
  import '@/nodes'
  import { storeToRefs } from 'pinia'
  import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
  import { Input } from '@/components/ui/input'
  import FlowToolbar from './FlowToolbar.vue'
  import LogPanel from './LogPanel.vue'
  import LogDrawer from './LogDrawer.vue'
  import { useAppStore } from '@/stores/app'
  import { useFlowStore } from '@/stores/flow'
  import { useLogStore } from '@/stores/log'
  import { FileText, Search } from 'lucide-vue-next'
  import { ref, onMounted, onBeforeUnmount } from 'vue'
  import { useLogicFlow } from '@/composables/useLogicFlow'
  import { useNodeLibrary } from '@/composables/useNodeLibrary'
  import { useFlowActions } from '@/composables/useFlowActions'

  const emit = defineEmits<{
    'flow-save': [data: any]
    'flow-load': [callback: (data: any) => void]
    'flow-run': []
    'lf-ready': [lf: any]
    'toggle-mini-map': []
  }>()

  const appStore = useAppStore()
  const flowStore = useFlowStore()
  const logStore = useLogStore()

  const containerRef = ref<HTMLElement | null>(null)

  const { showLogPanel, statusText, isSelectionMode } = storeToRefs(appStore)
  const { toggleLogPanel } = appStore
  const { nodeCount, edgeCount } = storeToRefs(flowStore)
  const { stats } = storeToRefs(logStore)

  const { lfInstance } = useLogicFlow({
    containerRef,
    onLfReady: lf => {
      emit('lf-ready', lf)
    }
  })

  const { filteredCategories, searchKeyword, getNodeLabel, getNodeColor, getNodeIcon, createNodeConfig } = useNodeLibrary()

  const { miniMapVisible, handleSave, handleLoad, handleClear, handleRun, handleZoomIn, handleZoomOut, handleFitView, handleDeleteSelected, handleCopySelected, handleToggleSelectionMode, handleToggleMiniMap, handleResize } = useFlowActions({
    lfInstance,
    containerRef
  })

  const handleDragStart = (event: DragEvent, nodeType: string) => {
    event.dataTransfer?.setData('application/logicflow-node', nodeType)
  }

  const handleDrop = (event: DragEvent) => {
    event.preventDefault()
    const nodeType = event.dataTransfer?.getData('application/logicflow-node')
    if (!nodeType || !lfInstance.value || !containerRef.value) return

    const rect = containerRef.value.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top

    const nodeConfig = createNodeConfig(nodeType, x, y)
    lfInstance.value.addNode(nodeConfig)
    flowStore.updateGraphData()
  }

  const handleDragOver = (event: DragEvent) => {
    event.preventDefault()
  }

  const onSave = (data: any) => {
    emit('flow-save', data)
  }

  const onLoad = (callback: (data: any) => void) => {
    emit('flow-load', callback)
  }

  const onRun = () => {
    emit('flow-run')
  }

  onMounted(() => {
    window.addEventListener('resize', handleResize)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', handleResize)
  })
</script>

<template>
  <div class="flex flex-col h-screen bg-gray-100">
    <FlowToolbar
      :show-log-panel="showLogPanel"
      :is-selection-mode="isSelectionMode"
      :mini-map-visible="miniMapVisible"
      :stats="stats"
      @save="handleSave(onSave)"
      @load="handleLoad(onLoad)"
      @clear="handleClear"
      @run="handleRun(onRun)"
      @zoom-in="handleZoomIn"
      @zoom-out="handleZoomOut"
      @fit-view="handleFitView"
      @delete-selected="handleDeleteSelected"
      @toggle-selection-mode="handleToggleSelectionMode"
      @toggle-log-panel="toggleLogPanel"
      @toggle-mini-map="handleToggleMiniMap"
    />

    <LogDrawer :open="showLogPanel" @close="toggleLogPanel">
      <template #header>
        <div class="flex items-center gap-2">
          <FileText class="h-5 w-5 text-gray-600" />
          <h3 class="text-lg font-semibold text-gray-800">执行日志</h3>
          <span class="px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-600">
            {{ stats.total }}
          </span>
          <span v-if="stats.error > 0" class="px-2 py-0.5 text-xs rounded-full bg-red-100 text-red-600"> {{ stats.error }} 错误 </span>
          <span v-if="stats.warning > 0" class="px-2 py-0.5 text-xs rounded-full bg-yellow-100 text-yellow-600"> {{ stats.warning }} 警告 </span>
        </div>
      </template>
      <LogPanel />
    </LogDrawer>

    <div class="flex flex-1 overflow-hidden">
      <div class="w-64 bg-white border-r border-gray-200 flex flex-col flex-shrink-0">
        <div class="p-4 font-semibold text-sm text-gray-800 border-b border-gray-200 bg-gray-50">节点库</div>

        <div class="p-3 border-b border-gray-200">
          <div class="relative">
            <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
            <Input v-model="searchKeyword" placeholder="搜索节点..." class="pl-9 h-8 text-xs w-full" />
          </div>
        </div>

        <div class="flex-1 overflow-y-auto">
          <Accordion type="multiple" collapsible class="w-full">
            <AccordionItem v-for="category in filteredCategories" :key="category.id" :value="category.id" class="border-b border-gray-100 last:border-b-0">
              <AccordionTrigger class="text-xs font-medium text-gray-700 hover:text-gray-900 px-4 py-2.5 transition-colors duration-150">
                {{ category.name }}
                <span class="ml-auto text-xs text-gray-500">{{ category.nodes.length }}</span>
              </AccordionTrigger>
              <AccordionContent class="px-4 py-3 space-y-2 animate-in slide-in-from-top-5 duration-300">
                <div
                  v-for="node in category.nodes"
                  :key="node.type"
                  class="flex items-center gap-3 p-2.5 bg-white border-2 rounded-md cursor-grab transition-all duration-200 hover:border-blue-500 hover:bg-blue-50 hover:-translate-y-0.5 hover:shadow-sm"
                  :style="{ borderColor: category.color }"
                  draggable="true"
                  @dragstart="handleDragStart($event, node.type)"
                >
                  <component :is="getNodeIcon(node.type)" class="h-5 w-5 flex-shrink-0" :style="{ color: category.color }" />
                  <span class="text-xs font-medium text-gray-800 truncate">{{ getNodeLabel(node.type) }}</span>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <div v-if="filteredCategories.length === 0" class="flex flex-col items-center justify-center p-8 text-gray-500">
            <Search class="h-8 w-8 mb-2 opacity-50" />
            <p class="text-xs text-center">未找到匹配的节点</p>
          </div>
        </div>
      </div>

      <div ref="containerRef" @drop="handleDrop" @dragover="handleDragOver" class="flex-1 relative overflow-hidden bg-gray-50"></div>
    </div>

    <div class="flex items-center p-2 bg-white border-t border-gray-200 text-xs text-gray-600 flex-shrink-0 gap-6 flex-wrap">
      <div class="flex items-center gap-1.5">
        <span class="font-medium text-gray-400">状态:</span>
        <span class="text-gray-800">{{ statusText }}</span>
      </div>
      <div class="flex items-center gap-1.5">
        <span class="font-medium text-gray-400">节点:</span>
        <span class="text-gray-800">{{ nodeCount }}</span>
      </div>
      <div class="flex items-center gap-1.5">
        <span class="font-medium text-gray-400">连线:</span>
        <span class="text-gray-800">{{ edgeCount }}</span>
      </div>
      <div class="flex items-center gap-1.5">
        <span class="font-medium text-gray-400">提示:</span>
        <span class="text-gray-800">拖拽节点到画布，点击节点连接点创建连线</span>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
  .lf-mini-map {
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    border: 1px solid #e5e7eb;
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(4px);
  }

  .lf-mini-map-header {
    background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
    border-bottom: 1px solid #e5e7eb;
    border-radius: 8px 8px 0 0;
    padding: 6px 10px;
    font-size: 12px;
    font-weight: 500;
    color: #475569;
  }

  .lf-mini-map-graph {
    border-radius: 0 0 8px 8px;
  }

  .lf-mini-map-close {
    color: #94a3b8;
    transition: color 0.2s;
  }

  .lf-mini-map-close:hover {
    color: #475569;
  }
</style>
