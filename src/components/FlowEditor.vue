<script setup lang="ts">
  import LogicFlow from '@logicflow/core'
  import '@logicflow/core/dist/index.css'
  import '@logicflow/extension/lib/style/index.css'
  import { DndPanel, SelectionSelect, MiniMap } from '@logicflow/extension'
  import '@/nodes'
  import { storeToRefs } from 'pinia'
  import { registerAllNodes, nodeRegistry } from '@/nodes'
  import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
  import { Input } from '@/components/ui/input'
  import FlowToolbar from './FlowToolbar.vue'
  import LogPanel from './LogPanel.vue'
  import LogDrawer from './LogDrawer.vue'
  import { useAppStore } from '@/stores/app'
  import { useFlowStore } from '@/stores/flow'
  import { useLogStore } from '@/stores/log'
  import { toast } from 'vue-sonner'
  import { Inbox, Cog, ArrowUpFromLine, HelpCircle, FileText, Search } from 'lucide-vue-next'
  import { DataType } from '@/types/model/node'
  import { computed, ref, shallowRef, onMounted, onBeforeUnmount, watchEffect } from 'vue'

const throttle = <T extends (...args: any[]) => any>(fn: T, delay: number): ((...args: Parameters<T>) => void) => {
  let timeoutId: ReturnType<typeof setTimeout> | null = null
  return (...args: Parameters<T>) => {
    if (timeoutId) clearTimeout(timeoutId)
    timeoutId = setTimeout(() => fn(...args), delay)
  }
}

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
  const { setStatusText, toggleLogPanel, toggleSelectionMode } = appStore
  const { lfInstance, nodeCount, edgeCount, selectedNode } = storeToRefs(flowStore)
  const { setLfInstance, selectNode, updateGraphData } = flowStore
  const { stats } = storeToRefs(logStore)
  const { info, warning } = logStore

  const PROTECTED_NODE_TYPES = ['start-node', 'end-node']

  const isProtectedNode = (nodeType: string): boolean => {
    return PROTECTED_NODE_TYPES.includes(nodeType)
  }

  const isTypeCompatible = (sourceType: DataType | string, targetType: DataType | string): boolean => {
    if (!sourceType || !targetType) return true
    if (sourceType === DataType.ANY || targetType === DataType.ANY) return true
    return sourceType === targetType
  }

  const debounce = <T extends (...args: any[]) => any>(fn: T, delay: number): ((...args: Parameters<T>) => void) => {
    let timeoutId: ReturnType<typeof setTimeout> | null = null
    return (...args: Parameters<T>) => {
      if (timeoutId) clearTimeout(timeoutId)
      timeoutId = setTimeout(() => fn(...args), delay)
    }
  }

  const validateEdgeConnection = (sourceNode: any, targetNode: any): { valid: boolean; warning?: string } => {
    const sourceType = sourceNode?.properties?.outputDataType || DataType.ANY
    const targetType = targetNode?.properties?.outputDataType || DataType.ANY

    if (!isTypeCompatible(sourceType, targetType)) {
      return {
        valid: true,
        warning: `数据类型不匹配: "${sourceNode.text || sourceNode.type}" 输出 ${sourceType} → "${targetNode.text || targetNode.type}" 期望 ${targetType}`
      }
    }

    return { valid: true }
  }

  const getNodeById = (nodeId: string): any => {
    if (!lfInstance.value) return null
    const graphData = lfInstance.value.getGraphData() as any
    return graphData.nodes?.find((n: any) => n.id === nodeId)
  }

  // 获取节点图标映射
  const getNodeIcon = (nodeType: string) => {
    const iconMap: Record<string, any> = {
      'http-input': Inbox,
      'mqtt-input': Inbox,
      'inject-input': Inbox,
      'http-request': ArrowUpFromLine,
      'mqtt-output': ArrowUpFromLine,
      'debug-output': ArrowUpFromLine,
      'function-process': Cog,
      'template-process': Cog,
      'convert-process': Cog,
      'condition-logic': HelpCircle,
      'switch-logic': HelpCircle,
      'delay-logic': HelpCircle,
      'file-storage': Cog,
      'database-storage': Cog,
      'context-storage': Cog
    }
    return iconMap[nodeType] || Cog
  }

  // 从 NodeRegistry 获取节点数据（使用 shallowRef 提高性能）
  const allCategories = shallowRef(nodeRegistry.getCategories())

  // 搜索关键词
  const searchKeyword = ref('')
  const debouncedSearchKeyword = ref('')

  // 搜索防抖
  const debouncedSearch = debounce((keyword: string) => {
    debouncedSearchKeyword.value = keyword
  }, 200)

  // 监听搜索关键词变化
  watchEffect(() => {
    debouncedSearch(searchKeyword.value)
  })

  // 过滤后的节点分类
  const filteredCategories = computed(() => {
    const keyword = debouncedSearchKeyword.value.toLowerCase().trim()
    if (!keyword) {
      return allCategories.value
    }

    return allCategories.value
      .map(category => {
        const filteredNodes = category.nodes.filter(node => 
          node.type.toLowerCase().includes(keyword) ||
          (node.description && node.description.toLowerCase().includes(keyword))
        )
        return {
          ...category,
          nodes: filteredNodes
        }
      })
      .filter(category => category.nodes.length > 0)
  })

  // 所有节点类型
  const nodeTypes = computed(() => {
    return allCategories.value.flatMap(category => category.nodes)
  })

  // 获取节点标签
  const getNodeLabel = (nodeType: string): string => {
    const node = nodeTypes.value.find(n => n.type === nodeType)
    if (node && node.description) {
      return node.description
    }
    
    // 类型转换为中文标签
    const labelMap: Record<string, string> = {
      'http-input': 'HTTP输入',
      'mqtt-input': 'MQTT订阅',
      'inject-input': '定时器',
      'http-request': 'HTTP请求',
      'mqtt-output': 'MQTT发布',
      'debug-output': '调试输出',
      'function-process': '函数处理',
      'template-process': '模板处理',
      'convert-process': '转换处理',
      'condition-logic': '条件判断',
      'switch-logic': '开关',
      'delay-logic': '延迟',
      'file-storage': '文件操作',
      'database-storage': '数据库',
      'context-storage': '上下文存储'
    }
    return labelMap[nodeType] || nodeType
  }

  // 获取节点颜色
  const getNodeColor = (categoryId: string): string => {
    const category = allCategories.value.find(c => c.id === categoryId)
    return category ? category.color : '#8c8c8c'
  }

  const initLogicFlow = () => {
    if (!containerRef.value) return

    LogicFlow.use(DndPanel)
    LogicFlow.use(SelectionSelect)
    LogicFlow.use(MiniMap)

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
        },
        outline: {
          stroke: 'transparent',
          strokeWidth: 0
        }
      },
      edgeEditable: false
    })

    registerAllNodes(lf)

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

    // 统一处理节点相关事件
    lf.on('node:click', ({ data }) => {
      selectNode(data)
    })

    lf.on('node:drag', () => {
      setStatusText('正在拖拽节点')
    })

    lf.on('node:drop', () => {
      setStatusText('节点已放置')
      updateCounts()
    })

    // 统一处理连线相关事件
    lf.on('edge:click', () => {
      setStatusText('选中连线')
    })

    lf.on('edge:add', ({ data }: any) => {
      const sourceNode = getNodeById(data.sourceNodeId)
      const targetNode = getNodeById(data.targetNodeId)

      if (sourceNode && targetNode) {
        const validation = validateEdgeConnection(sourceNode, targetNode)
        if (validation.warning) {
          toast.warning('数据类型警告', { description: validation.warning })
          warning(validation.warning, { sourceNodeId: sourceNode.id, targetNodeId: targetNode.id })
          setStatusText(`警告: ${validation.warning}`)
        } else {
          setStatusText('连线已添加')
        }
      } else {
        setStatusText('连线已添加')
      }
      updateCounts()
    })

    lf.on('edge:delete', () => {
      setStatusText('连线已删除')
      updateCounts()
    })

    // 统一处理删除相关事件
    lf.on('node:delete', ({ data }: any) => {
      if (selectedNode.value && selectedNode.value.id === data.id) {
        selectNode(null)
      }
      setStatusText('节点已删除')
      updateCounts()
    })

    lf.on('node:before-delete', ({ data }: any) => {
      if (isProtectedNode(data.type)) {
        const nodeName = data.type === 'start-node' ? '开始节点' : '结束节点'
        toast.error(`${nodeName}不可删除`, { description: '开始节点和结束节点是流程的必需节点，无法删除' })
        setStatusText(`${nodeName}不可删除`)
        return false
      }
      return true
    })

    // 统一处理选择相关事件
    lf.on('blank:click', () => {
      selectNode(null)
      setStatusText('就绪')
    })

    lf.on('selection:selected', ({ elements }) => {
      const nodeCount = elements.nodes ? elements.nodes.length : 0
      const edgeCount = elements.edges ? elements.edges.length : 0
      setStatusText(`已选中 ${nodeCount} 个节点和 ${edgeCount} 条连线`)
    })

    lf.on('selection:clear', () => {
      setStatusText('选择已清除')
    })

    setLfInstance(lf)
    emit('lf-ready', lf)
  }

  // 使用节流优化updateCounts方法，减少频繁调用updateGraphData带来的性能开销
  const updateCounts = throttle(() => {
    updateGraphData()
  }, 100)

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
      text: getNodeLabel(nodeType),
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
    setStatusText('流程已保存')
  }

  const handleLoad = () => {
    if (!lfInstance.value) return
    emit('flow-load', (loadedData: any) => {
      if (loadedData) {
        lfInstance.value?.render(loadedData)
        updateCounts()
        setStatusText('流程已加载')
      } else {
        alert('没有找到保存的流程')
      }
    })
  }

  const handleClear = () => {
    if (!lfInstance.value) return

    const graphData = lfInstance.value.getGraphData() as any

    const reservedNodes = (graphData.nodes || []).filter((node: any) => {
      return node.type === 'start-node' || node.type === 'end-node'
    })

    const newData = {
      nodes: reservedNodes,
      edges: []
    }

    lfInstance.value.render(newData)

    updateCounts()
    setStatusText('画布已清空，保留了开始和结束节点')
  }

  const handleRun = () => {
    emit('flow-run')
    setStatusText('正在执行流程')
  }

  const handleZoomIn = () => {
    lfInstance.value?.zoom(true)
    setStatusText('放大')
  }

  const handleZoomOut = () => {
    lfInstance.value?.zoom(false)
    setStatusText('缩小')
  }

  const handleFitView = () => {
    lfInstance.value?.fitView()
    setStatusText('适应视图')
  }

  const handleDeleteSelected = () => {
    const elements = lfInstance.value?.getSelectElements(true)
    if (elements && (elements.nodes.length > 0 || elements.edges.length > 0)) {
      const protectedNodes = elements.nodes.filter((node: any) => isProtectedNode(node.type))
      const deletableNodes = elements.nodes.filter((node: any) => !isProtectedNode(node.type))

      if (protectedNodes.length > 0) {
        const protectedNames = protectedNodes.map((n: any) => (n.type === 'start-node' ? '开始节点' : '结束节点')).join('、')
        toast.error(`${protectedNames}不可删除`, { description: '开始节点和结束节点是流程的必需节点，无法删除' })
        setStatusText(`${protectedNames}不可删除`)
      }

      if (deletableNodes.length > 0 || elements.edges.length > 0) {
        lfInstance.value?.clearSelectElements()
        deletableNodes.forEach((node: any) => lfInstance.value?.deleteNode(node.id))
        elements.edges.forEach((edge: any) => lfInstance.value?.deleteEdge(edge.id))
        updateCounts()
        if (deletableNodes.length > 0) {
          setStatusText('已删除选中元素')
        }
      } else if (protectedNodes.length > 0) {
        lfInstance.value?.clearSelectElements()
      }
    }
  }

  const handleCopySelected = () => {
    const elements = lfInstance.value?.getSelectElements(true)
    if (elements && elements.nodes.length > 0) {
      const newElements = elements.nodes.map(node => ({
        ...node,
        id: `${node.id}-copy-${Date.now()}`,
        x: node.x + 20,
        y: node.y + 20
      }))

      newElements.forEach(node => {
        lfInstance.value?.addNode(node)
      })

      updateCounts()
      setStatusText('已复制选中元素')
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

  const handleResize = debounce(() => {
    if (lfInstance.value && containerRef.value) {
      lfInstance.value.resize(containerRef.value.clientWidth, containerRef.value.clientHeight)
    }
  }, 100)

  const handleToggleLogPanel = () => {
    toggleLogPanel()
  }

  const handleToggleSelectionMode = () => {
    toggleSelectionMode()
    if (lfInstance.value) {
      if (isSelectionMode.value) {
        lfInstance.value.openSelectionSelect()
        setStatusText('框选模式已激活')
      } else {
        lfInstance.value.closeSelectionSelect()
        setStatusText('框选模式已关闭')
        lfInstance.value.clearSelectElements()
      }
    }
  }

  const miniMapVisible = ref(false)

  const handleToggleMiniMap = () => {
    miniMapVisible.value = !miniMapVisible.value
    const ext = lfInstance.value?.extension as any
    if (ext && ext.miniMap) {
      if (miniMapVisible.value) {
        if (containerRef.value) {
          const containerWidth = containerRef.value.clientWidth
          const leftPosition = containerWidth - 220
          ext.miniMap.show(leftPosition, 10)
        } else {
          ext.miniMap.show()
        }
      } else {
        ext.miniMap.hide()
      }
    }
    setStatusText(miniMapVisible.value ? '小地图已显示' : '小地图已隐藏')
  }
</script>

<template>
  <div class="flex flex-col h-screen bg-gray-100">
    <FlowToolbar
      :show-log-panel="showLogPanel"
      :is-selection-mode="isSelectionMode"
      :mini-map-visible="miniMapVisible"
      :stats="stats"
      @save="handleSave"
      @load="handleLoad"
      @clear="handleClear"
      @run="handleRun"
      @zoom-in="handleZoomIn"
      @zoom-out="handleZoomOut"
      @fit-view="handleFitView"
      @delete-selected="handleDeleteSelected"
      @toggle-selection-mode="handleToggleSelectionMode"
      @toggle-log-panel="handleToggleLogPanel"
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
        
        <!-- 搜索框 -->
        <div class="p-3 border-b border-gray-200">
          <div class="relative">
            <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              v-model="searchKeyword"
              placeholder="搜索节点..."
              class="pl-9 h-8 text-xs w-full"
            />
          </div>
        </div>
        
        <div class="flex-1 overflow-y-auto">
          <Accordion type="multiple" collapsible class="w-full">
            <AccordionItem 
              v-for="category in filteredCategories" 
              :key="category.id" 
              :value="category.id" 
              class="border-b border-gray-100 last:border-b-0"
            >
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
          
          <!-- 搜索无结果提示 -->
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

<style scoped>
</style>

<style>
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
