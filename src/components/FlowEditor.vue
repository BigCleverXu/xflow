<script setup lang="ts">
  import LogicFlow from '@logicflow/core'
  import '@logicflow/core/dist/index.css'
  import { DndPanel, SelectionSelect } from '@logicflow/extension'
  import '@logicflow/extension/dist/index.css'
  import { registerAllNodes } from '@/nodes'
  import { Button } from '@/components/ui/button'
  import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
  import { Save, Upload, Trash2, Play, ZoomIn, ZoomOut, Maximize, MinusSquare, Inbox, Cog, ArrowUpFromLine, HelpCircle, FileText, Square } from 'lucide-vue-next'
  import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
  import LogPanel from './LogPanel.vue'
  import LogDrawer from './LogDrawer.vue'
  import { useLogs } from '@/composables/useLogs'
  import { toast } from 'vue-sonner'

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
  const showLogPanel = ref(false)
  const isClearDialogOpen = ref(false)
  const isSelectionMode = ref(false)
  const { stats, info } = useLogs()

  const PROTECTED_NODE_TYPES = ['start-node', 'end-node']

  const isProtectedNode = (nodeType: string): boolean => {
    return PROTECTED_NODE_TYPES.includes(nodeType)
  }

  const nodeGroups = [
    {
      id: 'input',
      title: '输入节点',
      nodes: [
        { type: 'http-input', label: 'HTTP输入', icon: Inbox, color: '#52c41a' },
        { type: 'mqtt-input', label: 'MQTT订阅', icon: Inbox, color: '#52c41a' },
        { type: 'inject-input', label: '定时器', icon: Inbox, color: '#52c41a' }
      ]
    },
    {
      id: 'output',
      title: '输出节点',
      nodes: [
        { type: 'http-request', label: 'HTTP请求', icon: ArrowUpFromLine, color: '#722ed1' },
        { type: 'mqtt-output', label: 'MQTT发布', icon: ArrowUpFromLine, color: '#722ed1' },
        { type: 'debug-output', label: '调试输出', icon: ArrowUpFromLine, color: '#722ed1' }
      ]
    },
    {
      id: 'process',
      title: '处理节点',
      nodes: [
        { type: 'function-process', label: '函数处理', icon: Cog, color: '#1890ff' },
        { type: 'template-process', label: '模板处理', icon: Cog, color: '#1890ff' },
        { type: 'convert-process', label: '转换处理', icon: Cog, color: '#1890ff' }
      ]
    },
    {
      id: 'logic',
      title: '逻辑节点',
      nodes: [
        { type: 'condition-logic', label: '条件判断', icon: HelpCircle, color: '#fa8c16' },
        { type: 'switch-logic', label: '开关', icon: HelpCircle, color: '#fa8c16' },
        { type: 'delay-logic', label: '延迟', icon: HelpCircle, color: '#fa8c16' }
      ]
    },
    {
      id: 'storage',
      title: '存储节点',
      nodes: [
        { type: 'file-storage', label: '文件操作', icon: Cog, color: '#ff4d4f' },
        { type: 'database-storage', label: '数据库', icon: Cog, color: '#ff4d4f' },
        { type: 'context-storage', label: '上下文存储', icon: Cog, color: '#ff4d4f' }
      ]
    }
  ]

  // 为了保持兼容性，创建一个扁平的nodeTypes数组
  const nodeTypes = nodeGroups.flatMap(group => group.nodes)

  const initLogicFlow = () => {
    if (!containerRef.value) return

    LogicFlow.use(DndPanel)
    LogicFlow.use(SelectionSelect)

    const lf = new LogicFlow({
      container: containerRef.value,
      width: containerRef.value.clientWidth,
      height: containerRef.value.clientHeight,
      edgeType: 'bezier',
      grid: {
        size: 20,
        visible: true,
        type: 'dot',
        config: {
          color: '#e0e0e0',
          thickness: 1
        }
      },
      tools: {
        select: true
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
        },
        bezier: {
          strokeWidth: 2,
          stroke: '#999999',
          strokeDasharray: '',
          hoverStroke: '#1890ff',
          selectedStroke: '#1890ff'
        }
      }
    })

    registerAllNodes(lf)

    // 默认渲染开始节点和结束节点
    const defaultData = {
      nodes: [
        {
          id: 'start-node-' + Date.now(),
          type: 'start-node',
          x: 150,
          y: 200,
          text: '开始',
          properties: {
            data: '',
            text: '开始'
          }
        },
        {
          id: 'end-node-' + Date.now(),
          type: 'end-node',
          x: 150,
          y: 400,
          text: '结束',
          properties: {
            data: '',
            text: '结束'
          }
        }
      ],
      edges: []
    }

    lf.render(defaultData)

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

    lf.on('selection:selected', ({ elements }) => {
      const nodeCount = elements.nodes ? elements.nodes.length : 0
      const edgeCount = elements.edges ? elements.edges.length : 0
      updateStatus(`已选中 ${nodeCount} 个节点和 ${edgeCount} 条连线`)
    })

    lf.on('selection:clear', () => {
      updateStatus('选择已清除')
    })

    lf.on('node:before-delete', ({ data }: any) => {
      if (isProtectedNode(data.type)) {
        const nodeName = data.type === 'start-node' ? '开始节点' : '结束节点'
        toast.error(`${nodeName}不可删除`, { description: '开始节点和结束节点是流程的必需节点，无法删除' })
        updateStatus(`${nodeName}不可删除`)
        return false
      }
      return true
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

    // 获取当前画布数据
    const graphData = lfInstance.value.getGraphData() as any

    // 筛选出开始节点和结束节点
    const reservedNodes = (graphData.nodes || []).filter((node: any) => {
      return node.type === 'start-node' || node.type === 'end-node'
    })

    // 创建新的画布数据，只包含保留的节点
    const newData = {
      nodes: reservedNodes,
      edges: []
    }

    // 重新渲染画布
    lfInstance.value.render(newData)

    // 更新状态和计数
    updateCounts()
    updateStatus('画布已清空，保留了开始和结束节点')
    isClearDialogOpen.value = false
  }

  const handleRun = () => {
    emit('flow-run')
    info('流程执行开始')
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
      const protectedNodes = elements.nodes.filter((node: any) => isProtectedNode(node.type))
      const deletableNodes = elements.nodes.filter((node: any) => !isProtectedNode(node.type))

      if (protectedNodes.length > 0) {
        const protectedNames = protectedNodes.map((n: any) => (n.type === 'start-node' ? '开始节点' : '结束节点')).join('、')
        toast.error(`${protectedNames}不可删除`, { description: '开始节点和结束节点是流程的必需节点，无法删除' })
        updateStatus(`${protectedNames}不可删除`)
      }

      if (deletableNodes.length > 0 || elements.edges.length > 0) {
        lfInstance.value?.clearSelectElements()
        deletableNodes.forEach((node: any) => lfInstance.value?.deleteNode(node.id))
        elements.edges.forEach((edge: any) => lfInstance.value?.deleteEdge(edge.id))
        updateCounts()
        if (deletableNodes.length > 0) {
          updateStatus('已删除选中元素')
        }
      } else if (protectedNodes.length > 0) {
        lfInstance.value?.clearSelectElements()
      }
    }
  }

  const handleCopySelected = () => {
    const elements = lfInstance.value?.getSelectElements(true)
    if (elements && elements.nodes.length > 0) {
      // 复制选中的节点和连线
      const newElements = elements.nodes.map(node => ({
        ...node,
        id: `${node.id}-copy-${Date.now()}`,
        x: node.x + 20,
        y: node.y + 20
      }))

      // 添加复制的节点
      newElements.forEach(node => {
        lfInstance.value?.addNode(node)
      })

      updateCounts()
      updateStatus('已复制选中元素')
    }
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if ((event.key === 'Delete' || event.key === 'Backspace') && lfInstance.value) {
      const elements = lfInstance.value.getSelectElements(true)
      if (elements && elements.nodes.length > 0) {
        const protectedNodes = elements.nodes.filter((node: any) => isProtectedNode(node.type))
        if (protectedNodes.length > 0) {
          event.preventDefault()
          event.stopPropagation()
          const protectedNames = protectedNodes.map((n: any) => (n.type === 'start-node' ? '开始节点' : '结束节点')).join('、')
          toast.error(`${protectedNames}不可删除`, { description: '开始节点和结束节点是流程的必需节点，无法删除' })
          updateStatus(`${protectedNames}不可删除`)
        }
      }
    }
  }

  onMounted(() => {
    initLogicFlow()
    window.addEventListener('resize', handleResize)
    window.addEventListener('keydown', handleKeyDown)
  })

  onBeforeUnmount(() => {
    if (lfInstance.value) {
      lfInstance.value.destroy()
    }
    window.removeEventListener('resize', handleResize)
    window.removeEventListener('keydown', handleKeyDown)
  })

  const handleResize = () => {
    if (lfInstance.value && containerRef.value) {
      lfInstance.value.resize(containerRef.value.clientWidth, containerRef.value.clientHeight)
    }
  }

  const toggleLogPanel = () => {
    showLogPanel.value = !showLogPanel.value
  }

  const toggleSelectionMode = () => {
    isSelectionMode.value = !isSelectionMode.value
    if (lfInstance.value) {
      if (isSelectionMode.value) {
        // 启用框选模式
        lfInstance.value.openSelectionSelect()
        updateStatus('框选模式已激活')
      } else {
        // 禁用框选模式
        lfInstance.value.closeSelectionSelect()
        updateStatus('框选模式已关闭')
        lfInstance.value.clearSelectElements()
      }
    }
  }
</script>

<template>
  <div class="flex flex-col h-screen bg-gray-100">
    <div class="flex items-center p-3 bg-white border-b border-gray-200 gap-3 flex-shrink-0 flex-wrap">
      <div class="flex gap-2 pr-3 border-r border-gray-200">
        <Button variant="outline" size="sm" @click="handleSave" class="gap-1.5" title="保存流程">
          <Save class="h-4 w-4" />
          <span>保存</span>
        </Button>
        <Button variant="outline" size="sm" @click="handleLoad" class="gap-1.5" title="加载流程">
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
        <Button variant="default" size="sm" @click="handleRun" class="gap-1.5" title="运行流程">
          <Play class="h-4 w-4" />
          <span>运行</span>
        </Button>
      </div>
      <div class="flex gap-2 pr-3 border-r border-gray-200">
        <Button variant="outline" size="icon-sm" @click="handleZoomIn" class="" title="放大">
          <ZoomIn class="h-4 w-4" />
        </Button>
        <Button variant="outline" size="icon-sm" @click="handleZoomOut" class="" title="缩小">
          <ZoomOut class="h-4 w-4" />
        </Button>
        <Button variant="outline" size="icon-sm" @click="handleFitView" class="" title="适应视图">
          <Maximize class="h-4 w-4" />
        </Button>
      </div>
      <div class="flex gap-2">
        <Button variant="outline" size="icon-sm" @click="handleDeleteSelected" class="" title="删除选中">
          <MinusSquare class="h-4 w-4" />
        </Button>
      </div>
      <div class="flex gap-2 border-l border-gray-200 pl-3">
        <Button variant="outline" size="sm" @click="toggleSelectionMode" class="gap-1.5" :class="{ 'bg-blue-50 border-blue-500': isSelectionMode }" title="框选模式">
          <Square class="h-4 w-4" :class="{ 'text-blue-500': isSelectionMode }" />
          <span :class="{ 'text-blue-500': isSelectionMode }">框选</span>
        </Button>
      </div>
      <div class="flex gap-2 border-l border-gray-200 pl-3">
        <Button variant="outline" size="sm" @click="toggleLogPanel" class="gap-1.5" :class="{ 'bg-blue-50 border-blue-500': showLogPanel }" title="执行日志">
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

    <LogDrawer :open="showLogPanel" @close="showLogPanel = false">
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
      <div class="w-48 bg-white border-r border-gray-200 flex flex-col flex-shrink-0">
        <div class="p-4 font-semibold text-sm text-gray-800 border-b border-gray-200 bg-gray-50">节点库</div>
        <div class="flex-1 overflow-y-auto">
          <Accordion type="multiple" collapsible class="w-full">
            <AccordionItem v-for="group in nodeGroups" :key="group.id" :value="group.id" class="border-b border-gray-100 last:border-b-0">
              <AccordionTrigger class="text-xs font-medium text-gray-700 hover:text-gray-900 px-4 py-2.5 transition-colors duration-150">
                {{ group.title }}
              </AccordionTrigger>
              <AccordionContent class="px-4 py-3 space-y-2 animate-in slide-in-from-top-5 duration-300">
                <div
                  v-for="nodeType in group.nodes"
                  :key="nodeType.type"
                  class="flex items-center gap-3 p-2.5 bg-white border-2 rounded-md cursor-grab transition-all duration-200 hover:border-blue-500 hover:bg-blue-50 hover:-translate-y-0.5 hover:shadow-sm"
                  :style="{ borderColor: nodeType.color }"
                  draggable="true"
                  @dragstart="handleDragStart($event, nodeType.type)"
                >
                  <component :is="nodeType.icon" class="h-5 w-5 flex-shrink-0" :style="{ color: nodeType.color }" />
                  <span class="text-xs font-medium text-gray-800 truncate">{{ nodeType.label }}</span>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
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

<style scoped>
  /* 移除scoped样式，使用Tailwind CSS工具类 */
</style>
