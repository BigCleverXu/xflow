<script setup lang="ts">
  import { ref, onMounted, onBeforeUnmount, defineProps, defineEmits } from 'vue'
  import LogicFlow from '@logicflow/core'
  import '@logicflow/core/dist/index.css'
  import { DndPanel, SelectionSelect } from '@logicflow/extension'
  import '@logicflow/extension/dist/index.css'
  import { registerCustomNodes } from '../nodes/customNodes'

  const props = defineProps<{
    lf: LogicFlow | null
  }>()

  const emit = defineEmits<{
    'node-select': [node: any]
    'flow-save': [data: any]
    'flow-load': []
    'flow-run': []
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
          fill: '#666'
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

    lf.on('edge:click', ({ data }) => {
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
    props.lf = lf
  }

  const updateStatus = (text: string) => {
    statusText.value = text
  }

  const updateCounts = () => {
    if (!lfInstance.value) return
    const graphData = lfInstance.value.getGraphData()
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
    const loadedData = emit('flow-load')
    if (loadedData) {
      lfInstance.value.render(loadedData)
      updateCounts()
      updateStatus('流程已加载')
    } else {
      alert('没有找到保存的流程')
    }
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
  <div class="flow-editor">
    <div class="toolbar">
      <div class="toolbar-group">
        <button @click="handleSave" class="toolbar-btn" title="保存流程">
          <span>💾</span>
          <span>保存</span>
        </button>
        <button @click="handleLoad" class="toolbar-btn" title="加载流程">
          <span>📂</span>
          <span>加载</span>
        </button>
        <button @click="handleClear" class="toolbar-btn" title="清空画布">
          <span>🗑️</span>
          <span>清空</span>
        </button>
      </div>
      <div class="toolbar-group">
        <button @click="handleRun" class="toolbar-btn primary" title="运行流程">
          <span>▶️</span>
          <span>运行</span>
        </button>
      </div>
      <div class="toolbar-group">
        <button @click="handleZoomIn" class="toolbar-btn" title="放大">
          <span>🔍+</span>
        </button>
        <button @click="handleZoomOut" class="toolbar-btn" title="缩小">
          <span>🔍-</span>
        </button>
        <button @click="handleFitView" class="toolbar-btn" title="适应视图">
          <span>⛶</span>
        </button>
      </div>
      <div class="toolbar-group">
        <button @click="handleDeleteSelected" class="toolbar-btn" title="删除选中">
          <span>🗑️</span>
        </button>
      </div>
    </div>

    <div class="editor-content">
      <div class="node-palette">
        <div class="palette-header">节点库</div>
        <div class="node-list">
          <div v-for="nodeType in nodeTypes" :key="nodeType.type" class="node-item" :style="{ borderColor: nodeType.color }" draggable="true" @dragstart="handleDragStart($event, nodeType.type)">
            <span class="node-icon">{{ nodeType.icon }}</span>
            <span class="node-label">{{ nodeType.label }}</span>
          </div>
        </div>
      </div>

      <div class="canvas-container" ref="containerRef" @drop="handleDrop" @dragover="handleDragOver">
        <div class="canvas-placeholder" v-if="nodeCount === 0">
          <div class="placeholder-content">
            <span class="placeholder-icon">📊</span>
            <p>从左侧拖拽节点到此处开始创建流程</p>
          </div>
        </div>
      </div>
    </div>

    <div class="status-bar">
      <div class="status-item">
        <span class="status-label">状态:</span>
        <span class="status-value">{{ statusText }}</span>
      </div>
      <div class="status-item">
        <span class="status-label">节点:</span>
        <span class="status-value">{{ nodeCount }}</span>
      </div>
      <div class="status-item">
        <span class="status-label">连线:</span>
        <span class="status-value">{{ edgeCount }}</span>
      </div>
      <div class="status-item">
        <span class="status-label">提示:</span>
        <span class="status-value">拖拽节点到画布，点击节点连接点创建连线</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
  .flow-editor {
    display: flex;
    flex-direction: column;
    height: 100vh;
    background: #f5f5f5;
  }

  .toolbar {
    display: flex;
    align-items: center;
    padding: 12px 16px;
    background: white;
    border-bottom: 1px solid #e8e8e8;
    gap: 12px;
    flex-shrink: 0;
  }

  .toolbar-group {
    display: flex;
    gap: 8px;
    padding-right: 12px;
    border-right: 1px solid #e8e8e8;
  }

  .toolbar-group:last-child {
    border-right: none;
  }

  .toolbar-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    background: white;
    border: 1px solid #d9d9d9;
    border-radius: 4px;
    cursor: pointer;
    font-size: 13px;
    color: #333;
    transition: all 0.2s;
  }

  .toolbar-btn:hover {
    background: #f5f5f5;
    border-color: #1890ff;
    color: #1890ff;
  }

  .toolbar-btn.primary {
    background: #1890ff;
    border-color: #1890ff;
    color: white;
  }

  .toolbar-btn.primary:hover {
    background: #40a9ff;
    border-color: #40a9ff;
  }

  .editor-content {
    display: flex;
    flex: 1;
    overflow: hidden;
  }

  .node-palette {
    width: 200px;
    background: white;
    border-right: 1px solid #e8e8e8;
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
  }

  .palette-header {
    padding: 16px;
    font-weight: 600;
    font-size: 14px;
    color: #333;
    border-bottom: 1px solid #e8e8e8;
    background: #fafafa;
  }

  .node-list {
    flex: 1;
    overflow-y: auto;
    padding: 12px;
  }

  .node-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    margin-bottom: 8px;
    background: white;
    border: 2px solid #e8e8e8;
    border-radius: 6px;
    cursor: grab;
    transition: all 0.2s;
  }

  .node-item:hover {
    border-color: #1890ff;
    background: #f0f9ff;
    transform: translateY(-2px);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }

  .node-item:active {
    cursor: grabbing;
  }

  .node-icon {
    font-size: 20px;
  }

  .node-label {
    font-size: 13px;
    color: #333;
    font-weight: 500;
  }

  .canvas-container {
    flex: 1;
    position: relative;
    overflow: hidden;
    background: #fafafa;
  }

  .canvas-placeholder {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    text-align: center;
    color: #999;
  }

  .placeholder-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
  }

  .placeholder-icon {
    font-size: 64px;
    opacity: 0.5;
  }

  .placeholder-content p {
    font-size: 14px;
    margin: 0;
  }

  .status-bar {
    display: flex;
    align-items: center;
    padding: 8px 16px;
    background: white;
    border-top: 1px solid #e8e8e8;
    font-size: 12px;
    color: #666;
    flex-shrink: 0;
    gap: 24px;
  }

  .status-item {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .status-label {
    font-weight: 500;
    color: #999;
  }

  .status-value {
    color: #333;
  }

  @media (max-width: 1024px) {
    .node-palette {
      width: 160px;
    }

    .toolbar-btn {
      padding: 6px 12px;
      font-size: 12px;
    }
  }

  @media (max-width: 768px) {
    .toolbar {
      flex-wrap: wrap;
      gap: 8px;
    }

    .toolbar-group {
      border-right: none;
      padding-right: 0;
    }

    .node-palette {
      width: 140px;
    }

    .status-bar {
      flex-wrap: wrap;
      gap: 12px;
    }

    .status-item:nth-child(n + 3) {
      display: none;
    }
  }
</style>
