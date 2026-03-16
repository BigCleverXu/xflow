<script setup lang="ts">
import '@/nodes'
import { storeToRefs } from 'pinia'
import FlowToolbar from './FlowToolbar.vue'
import FlowStatusBar from './FlowStatusBar.vue'
import LogPanel from '@/components/logs-info/LogPanel.vue'
import LogDrawer from '@/components/logs-info/LogDrawer.vue'
import EdgeContextMenu from './EdgeContextMenu.vue'
import { useAppStore } from '@/stores/app'
import { useFlowStore } from '@/stores/flow'
import { useLogStore } from '@/stores/log'
import { FileText } from 'lucide-vue-next'
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useLogicFlow } from '@/composables/useLogicFlow'
import { useNodeLibrary } from '@/composables/useNodeLibrary'
import { useFlowActions } from '@/composables/useFlowActions'

interface FlowEditorProps {
  disabled?: boolean
  isRunning?: boolean
  instanceId?: string
}

const props = withDefaults(defineProps<FlowEditorProps>(), {
  disabled: false,
  isRunning: false,
  instanceId: undefined,
})

const emit = defineEmits<{
  'flow-save': [data: any]
  'flow-load': [callback: (data: any) => void]
  'flow-run': []
  'flow-stop': []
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

const {
  lfInstance,
  contextMenuVisible,
  contextMenuPosition,
  contextMenuEdgeId,
  deleteEdgeWithFeedback,
  closeContextMenu,
} = useLogicFlow({
  containerRef,
  disabled: props.disabled,
  onLfReady: (lf) => {
    emit('lf-ready', lf)
  },
})

const handleDeleteEdge = async (edgeId: string) => {
  await deleteEdgeWithFeedback(edgeId)
}

const {
  filteredCategories,
  searchKeyword,
  getNodeLabel,
  getNodeIcon,
  createNodeConfig,
} = useNodeLibrary()

const {
  miniMapVisible,
  handleClear,
  handleRun,
  handleZoomIn,
  handleZoomOut,
  handleFitView,
  handleDeleteSelected,
  handleToggleSelectionMode,
  handleToggleMiniMap,
  handleResize,
} = useFlowActions({
  lfInstance,
  containerRef,
})

const nodeLibraryOpen = ref(false)

const handleDragStart = (event: DragEvent, nodeType: string) => {
  event.dataTransfer?.setData('application/logicflow-node', nodeType)
}

const handleDrop = (event: DragEvent) => {
  if (props.disabled) return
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

const onRun = () => {
  emit('flow-run')
}

const handleStop = () => {
  emit('flow-stop')
}

onMounted(() => {
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<template>
  <div class="flex flex-col h-full bg-gray-100">
    <FlowToolbar
      :show-log-panel="showLogPanel"
      :is-selection-mode="isSelectionMode"
      :mini-map-visible="miniMapVisible"
      :stats="stats"
      :node-library-open="nodeLibraryOpen"
      :categories="filteredCategories"
      :search-keyword="searchKeyword"
      :get-node-label="getNodeLabel"
      :get-node-icon="getNodeIcon"
      :is-running="isRunning"
      @clear="handleClear"
      @run="handleRun(props.isRunning ? handleStop : onRun)"
      @stop="emit('flow-stop')"
      @zoom-in="handleZoomIn"
      @zoom-out="handleZoomOut"
      @fit-view="handleFitView"
      @delete-selected="handleDeleteSelected"
      @toggle-selection-mode="handleToggleSelectionMode"
      @toggle-log-panel="toggleLogPanel"
      @toggle-mini-map="handleToggleMiniMap"
      @update:node-library-open="nodeLibraryOpen = $event"
      @update:search-keyword="(val) => (searchKeyword = val)"
      @node-dragstart="handleDragStart"
    />

    <LogDrawer
      :open="showLogPanel"
      :instance-id="instanceId"
      @close="toggleLogPanel"
    >
      <template #header>
        <div class="flex items-center gap-2">
          <FileText class="h-5 w-5 text-gray-600" />
          <h3 class="text-lg font-semibold text-gray-800">执行日志</h3>
          <span
            class="px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-600"
          >
            {{ stats.total }}
          </span>
          <span
            v-if="stats.error > 0"
            class="px-2 py-0.5 text-xs rounded-full bg-red-100 text-red-600"
          >
            {{ stats.error }} 错误
          </span>
          <span
            v-if="stats.warning > 0"
            class="px-2 py-0.5 text-xs rounded-full bg-yellow-100 text-yellow-600"
          >
            {{ stats.warning }} 警告
          </span>
        </div>
      </template>
      <template #default="{ instanceId: drawerInstanceId }">
        <LogPanel :instance-id="drawerInstanceId" />
      </template>
    </LogDrawer>

    <div class="flex flex-1 overflow-hidden">
      <div
        ref="containerRef"
        class="flex-1 relative overflow-hidden bg-gray-50"
        @drop="handleDrop"
        @dragover="handleDragOver"
      ></div>

      <EdgeContextMenu
        :visible="contextMenuVisible"
        :x="contextMenuPosition.x"
        :y="contextMenuPosition.y"
        :edge-id="contextMenuEdgeId"
        @delete="handleDeleteEdge"
        @close="closeContextMenu"
      />
    </div>

    <FlowStatusBar
      :status-text="statusText"
      :node-count="nodeCount"
      :edge-count="edgeCount"
    />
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
