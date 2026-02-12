<script setup lang="ts">
  import LogicFlow from '@logicflow/core'
  import '@logicflow/core/dist/index.css'
  import { DndPanel, SelectionSelect } from '@logicflow/extension'
  import '@logicflow/extension/dist/index.css'
  import { registerCustomNodes } from '@/nodes/customNodes'

  const emit = defineEmits<{
    'node-select': [node: any]
    'flow-save': [data: any]
    'flow-load': [callback: (data: any) => void]
    'flow-run': []
    'lf-ready': [lf: LogicFlow]
  }>()

  const containerRef = ref<HTMLElement | null>(null)
  const lfInstance = ref<LogicFlow | null>(null)
  const statusText = ref('就绪')
  const nodeCount = ref(0)
  const edgeCount = ref(0)

  const nodeTypes = [
    { type: 'input', label: '输入节点', icon: '📥', color: '#52c41a' },
    { type: 'process', label: '处理节点', icon: '⚙️', color: '#1890ff' },
    { type: 'output', label: '输出节点', icon: '📤', color: '#722ed1' },
    { type: 'condition', label: '条件节点', icon: '❓', color: '#fa8c16' }
  ]

  const initLogicFlow = () => {
    if (!containerRef.value) return

    LogicFlow.use(DndPanel)
    LogicFlow.use(SelectionSelect)

    const lf = new LogicFlow({
      container: containerRef.value,
      width: containerRef.value.clientWidth,
      height: containerRef.value.clientHeight,
      background: {
        backgroundImage: 'radial-gradient(#e0e0e0 1px, transparent 1px)',
        backgroundSize: '20px 20px'
      },
      grid: {
        size: 20,
        visible: true,
        type: 'dot',
        config: {
          color: '#e0e0e0',
          thickness: 1
        }
      },
      keyboard: {
        enabled: true
      },
      style: {
        rect: {
          rx: 5,
          ry: 5,
          strokeWidth: 2
        },
        circle: {
          r: 20
        },
        nodeText: {
          fontSize: 12,
          fill: '#333'
        },
        edgeText: {
          fontSize: 12,
          fill: '#666',
          textWidth: 100
        }
      }
    })

    registerCustomNodes(lf)

    lf.render({})

    lf.on('node:click', ({ data }) => {
      emit('node-select', data)
    })

    lf.on('node:drag', () => {
      updateStatus('正在拖拽节点')
    })

    lf.on('node:drop', () => {
      updateStatus('节点已放置')
      updateCounts()
    })

    lf.on('edge:click', () => {
      updateStatus('选中连线')
    })

    lf.on('edge:add', () => {
      updateStatus('连线已添加')
      updateCounts()
    })

    lf.on('edge:delete', () => {
      updateStatus('连线已删除')
      updateCounts()
    })

    lf.on('node:delete', () => {
      updateStatus('节点已删除')
      updateCounts()
    })

    lf.on('blank:click', () => {
      emit('node-select', null)
      updateStatus('就绪')
    })

    lfInstance.value = lf
    emit('lf-ready', lf)
  }

  const updateStatus = (text: string) => {
    statusText.value = text
  }

  const updateCounts = () => {
    if (!lfInstance.value) return
    const graphData = lfInstance.value.getGraphData() as any
    nodeCount.value = graphData.nodes?.length || 0
    edgeCount.value = graphData.edges?.length || 0
  }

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

    const nodeConfig = {
      type: nodeType,
      x,
      y,
      text: nodeTypes.find(n => n.type === nodeType)?.label || nodeType,
      properties: {
        data: '',
        operation: 'identity',
        condition: 'true'
      }
    }

    lfInstance.value.addNode(nodeConfig)
    updateCounts()
  }

  const handleDragOver = (event: DragEvent) => {
    event.preventDefault()
  }

  const handleSave = () => {
    if (!lfInstance.value) return
    const data = lfInstance.value.getGraphData()
    emit('flow-save', data)
    updateStatus('流程已保存')
  }

  const handleLoad = () => {
    if (!lfInstance.value) return
    emit('flow-load', (loadedData: any) => {
      if (loadedData) {
        lfInstance.value?.render(loadedData)
        updateCounts()
        updateStatus('流程已加载')
      } else {
        alert('没有找到保存的流程')
      }
    })
  }

  const handleClear = () => {
    if (!lfInstance.value) return
    if (confirm('确定要清空画布吗？')) {
      lfInstance.value.clearData()
      updateCounts()
      updateStatus('画布已清空')
    }
  }

  const handleRun = () => {
    emit('flow-run')
    updateStatus('正在执行流程')
  }

  const handleZoomIn = () => {
    lfInstance.value?.zoom(true)
    updateStatus('放大')
  }

  const handleZoomOut = () => {
    lfInstance.value?.zoom(false)
    updateStatus('缩小')
  }

  const handleFitView = () => {
    lfInstance.value?.fitView()
    updateStatus('适应视图')
  }

  const handleDeleteSelected = () => {
    const elements = lfInstance.value?.getSelectElements(true)
    if (elements && (elements.nodes.length > 0 || elements.edges.length > 0)) {
      lfInstance.value?.clearSelectElements()
      elements.nodes.forEach(node => lfInstance.value?.deleteNode(node.id))
      elements.edges.forEach(edge => lfInstance.value?.deleteEdge(edge.id))
      updateCounts()
      updateStatus('已删除选中元素')
    }
  }

  onMounted(() => {
    initLogicFlow()
    window.addEventListener('resize', handleResize)
  })

  onBeforeUnmount(() => {
    if (lfInstance.value) {
      lfInstance.value.destroy()
    }
    window.removeEventListener('resize', handleResize)
  })

  const handleResize = () => {
    if (lfInstance.value && containerRef.value) {
      lfInstance.value.resize(containerRef.value.clientWidth, containerRef.value.clientHeight)
    }
  }
</script>

<template>
  <div class="flex flex-col h-screen bg-gray-100">
    <div class="flex items-center p-3 bg-white border-b border-gray-200 gap-3 flex-shrink-0 flex-wrap">
      <div class="flex gap-2 pr-3 border-r border-gray-200">
        <button @click="handleSave" class="flex items-center gap-1.5 px-4 py-2 bg-white border border-gray-300 rounded text-sm text-gray-800 hover:bg-gray-50 hover:border-blue-500 hover:text-blue-600 transition-colors" title="保存流程">
          <span>💾</span>
          <span>保存</span>
        </button>
        <button @click="handleLoad" class="flex items-center gap-1.5 px-4 py-2 bg-white border border-gray-300 rounded text-sm text-gray-800 hover:bg-gray-50 hover:border-blue-500 hover:text-blue-600 transition-colors" title="加载流程">
          <span>📂</span>
          <span>加载</span>
        </button>
        <button @click="handleClear" class="flex items-center gap-1.5 px-4 py-2 bg-white border border-gray-300 rounded text-sm text-gray-800 hover:bg-gray-50 hover:border-blue-500 hover:text-blue-600 transition-colors" title="清空画布">
          <span>🗑️</span>
          <span>清空</span>
        </button>
      </div>
      <div class="flex gap-2 pr-3 border-r border-gray-200">
        <button @click="handleRun" class="flex items-center gap-1.5 px-4 py-2 bg-blue-600 border border-blue-600 rounded text-sm text-white hover:bg-blue-500 hover:border-blue-500 transition-colors" title="运行流程">
          <span>▶️</span>
          <span>运行</span>
        </button>
      </div>
      <div class="flex gap-2 pr-3 border-r border-gray-200">
        <button @click="handleZoomIn" class="flex items-center gap-1.5 px-4 py-2 bg-white border border-gray-300 rounded text-sm text-gray-800 hover:bg-gray-50 hover:border-blue-500 hover:text-blue-600 transition-colors" title="放大">
          <span>🔍+</span>
        </button>
        <button @click="handleZoomOut" class="flex items-center gap-1.5 px-4 py-2 bg-white border border-gray-300 rounded text-sm text-gray-800 hover:bg-gray-50 hover:border-blue-500 hover:text-blue-600 transition-colors" title="缩小">
          <span>🔍-</span>
        </button>
        <button @click="handleFitView" class="flex items-center gap-1.5 px-4 py-2 bg-white border border-gray-300 rounded text-sm text-gray-800 hover:bg-gray-50 hover:border-blue-500 hover:text-blue-600 transition-colors" title="适应视图">
          <span>⛶</span>
        </button>
      </div>
      <div class="flex gap-2">
        <button @click="handleDeleteSelected" class="flex items-center gap-1.5 px-4 py-2 bg-white border border-gray-300 rounded text-sm text-gray-800 hover:bg-gray-50 hover:border-blue-500 hover:text-blue-600 transition-colors" title="删除选中">
          <span>🗑️</span>
        </button>
      </div>
    </div>

    <div class="flex flex-1 overflow-hidden">
      <div class="w-48 bg-white border-r border-gray-200 flex flex-col flex-shrink-0">
        <div class="p-4 font-semibold text-sm text-gray-800 border-b border-gray-200 bg-gray-50">节点库</div>
        <div class="flex-1 overflow-y-auto p-3">
          <div
            v-for="nodeType in nodeTypes"
            :key="nodeType.type"
            class="flex items-center gap-3 p-3 mb-2 bg-white border-2 rounded-md cursor-grab transition-all hover:border-blue-500 hover:bg-blue-50 hover:-translate-y-0.5 hover:shadow-sm"
            :style="{ borderColor: nodeType.color }"
            draggable="true"
            @dragstart="handleDragStart($event, nodeType.type)"
          >
            <span class="text-2xl">{{ nodeType.icon }}</span>
            <span class="text-sm font-medium text-gray-800">{{ nodeType.label }}</span>
          </div>
        </div>
      </div>

      <div ref="containerRef" @drop="handleDrop" @dragover="handleDragOver" class="flex-1 relative overflow-hidden bg-gray-50"></div>
      <div v-if="nodeCount === 0" class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center text-gray-400 pointer-events-none" style="margin-left: 192px">
        <div class="flex flex-col items-center gap-4">
          <span class="text-8xl opacity-50">📊</span>
          <p class="text-sm m-0">从左侧拖拽节点到此处开始创建流程</p>
        </div>
      </div>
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

<style scoped>
  /* 移除scoped样式，使用Tailwind CSS工具类 */
</style>
