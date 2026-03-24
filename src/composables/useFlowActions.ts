import type { Ref } from 'vue'
import type LogicFlow from '@logicflow/core'
import { useAppStore } from '@/stores/app'
import { useFlowStore } from '@/stores/flow'
import { toast } from 'vue-sonner'
import {
  isProtectedNode,
  filterProtectedNodes,
  getProtectedNodeNames,
  createClearedFlowData,
  isStartNode,
  calculateNodeSpacing,
} from '@/utils/flowUtils'
import { NODE_LAYOUT } from '@/config/ui'
import { generateNodeId } from '@/utils/idUtils'

interface UseFlowActionsOptions {
  lfInstance: Ref<LogicFlow | null>
  containerRef: Ref<HTMLElement | null>
}

export function useFlowActions(options: UseFlowActionsOptions) {
  const { lfInstance, containerRef } = options

  const appStore = useAppStore()
  const flowStore = useFlowStore()

  const { setStatusText } = appStore
  const { updateGraphData } = flowStore

  const miniMapVisible = ref(false)
  const isLayouting = ref(false)
  const isExporting = ref(false)

  const handleSave = (onSave?: (data: any) => void) => {
    if (!lfInstance.value) return
    const data = lfInstance.value.getGraphData()
    setStatusText('流程已保存')
    onSave?.(data)
  }

  const handleLoad = (onLoad: (callback: (data: any) => void) => void) => {
    if (!lfInstance.value) return
    onLoad((loadedData: any) => {
      if (loadedData) {
        lfInstance.value?.render(loadedData)
        updateGraphData()
        setStatusText('流程已加载')
      } else {
        alert('没有找到保存的流程')
      }
    })
  }

  const handleClear = () => {
    if (!lfInstance.value) return

    const graphData = lfInstance.value.getGraphData() as any
    const newData = createClearedFlowData(graphData)

    lfInstance.value.render(newData)
    updateGraphData()
    setStatusText('画布已清空，保留了开始和结束节点')
  }

  const handleRun = (onRun?: () => void) => {
    onRun?.()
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
      const { protected: protectedNodes, deletable: deletableNodes } =
        filterProtectedNodes(elements.nodes)

      if (protectedNodes.length > 0) {
        const protectedNames = getProtectedNodeNames(protectedNodes)
        toast.error(`${protectedNames}不可删除`, {
          description: '开始节点和结束节点是流程的必需节点，无法删除',
        })
        setStatusText(`${protectedNames}不可删除`)
      }

      if (deletableNodes.length > 0 || elements.edges.length > 0) {
        lfInstance.value?.clearSelectElements()
        deletableNodes.forEach((node: any) =>
          lfInstance.value?.deleteNode(node.id),
        )
        elements.edges.forEach((edge: any) =>
          lfInstance.value?.deleteEdge(edge.id),
        )
        updateGraphData()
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
      const newElements = elements.nodes.map((node) => ({
        ...node,
        id: generateNodeId(node.type),
        x: node.x + 20,
        y: node.y + 20,
      }))

      newElements.forEach((node) => {
        lfInstance.value?.addNode(node)
      })

      updateGraphData()
      setStatusText('已复制选中元素')
    }
  }

  const handleToggleSelectionMode = () => {
    appStore.toggleSelectionMode()
    if (lfInstance.value) {
      if (appStore.isSelectionMode) {
        lfInstance.value.openSelectionSelect()
        setStatusText('框选模式已激活')
      } else {
        lfInstance.value.closeSelectionSelect()
        setStatusText('框选模式已关闭')
        lfInstance.value.clearSelectElements()
      }
    }
  }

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

  const handleAutoLayout = () => {
    if (!lfInstance.value) return

    const graphData = lfInstance.value.getGraphData() as any
    const nodes = graphData.nodes || []

    if (nodes.length === 0) {
      toast.warning('请先添加节点', {
        description: '画布上没有节点，无法执行自动布局',
      })
      setStatusText('请先添加节点')
      return
    }

    isLayouting.value = true
    setStatusText('正在布局')

    try {
      const ext = lfInstance.value.extension as any
      if (ext && ext.dagre) {
        ext.dagre.layout({
          rankdir: 'LR',
          align: 'UL',
          nodesep: 100,
          ranksep: 150,
          marginx: 120,
          marginy: 120,
          isDefaultAnchor: false,
        })

        nodes.forEach((node: any) => {
          const nodeModel = lfInstance.value?.getNodeModelById(node.id)
          if (nodeModel && typeof nodeModel.forceUpdateEdges === 'function') {
            nodeModel.forceUpdateEdges()
          }
        })

        lfInstance.value.fitView()
        updateGraphData()
        setStatusText('布局完成')
      } else {
        throw new Error('Dagre 插件未注册')
      }
    } catch (error) {
      console.error('Auto layout failed:', error)
      toast.error('布局失败', {
        description: '自动布局执行失败，请重试',
      })
      setStatusText('布局失败')
    } finally {
      isLayouting.value = false
    }
  }

  const handleExportSnapshot = () => {
    if (!lfInstance.value) return

    const graphData = lfInstance.value.getGraphData() as any
    const nodes = graphData.nodes || []

    if (nodes.length === 0) {
      toast.warning('画布上没有内容', {
        description: '请先添加节点后再导出图片',
      })
      setStatusText('画布上没有内容')
      return
    }

    isExporting.value = true
    setStatusText('正在导出')

    try {
      lfInstance.value.getSnapshot('工作流图', {
        fileType: 'png',
        backgroundColor: '#ffffff',
        padding: 40,
      })
      setStatusText('导出成功')
    } catch (error) {
      console.error('Export snapshot failed:', error)
      toast.error('导出失败', {
        description: '导出图片失败，请重试',
      })
      setStatusText('导出失败')
    } finally {
      isExporting.value = false
    }
  }

  const handleResize = useDebounceFn(() => {
    if (lfInstance.value && containerRef.value) {
      const containerWidth = containerRef.value.clientWidth
      const containerHeight = containerRef.value.clientHeight
      lfInstance.value.resize(containerWidth, containerHeight)

      const graphData = lfInstance.value.getGraphData() as any
      const nodes = graphData.nodes || []
      const hasOnlyProtectedNodes = nodes.every((n: any) =>
        isProtectedNode(n.type),
      )

      if (hasOnlyProtectedNodes && nodes.length === 2) {
        const centerX = containerWidth / 2
        const centerY = containerHeight / 2
        const spacing = calculateNodeSpacing(containerWidth)
        const halfSpacing = spacing / 2

        nodes.forEach((node: any) => {
          const newX = isStartNode(node.type)
            ? centerX - halfSpacing
            : centerX + halfSpacing
          const newY = centerY + NODE_LAYOUT.VERTICAL_OFFSET

          if (node.x !== newX || node.y !== newY) {
            lfInstance.value?.setProperties(node.id, node.properties || {})
            const nodeModel = lfInstance.value?.getNodeModelById(node.id)
            if (nodeModel) {
              nodeModel.x = newX
              nodeModel.y = newY
            }
          }
        })
        updateGraphData()
      }
    }
  }, 100)

  return {
    miniMapVisible,
    isLayouting,
    isExporting,
    handleSave,
    handleLoad,
    handleClear,
    handleRun,
    handleZoomIn,
    handleZoomOut,
    handleFitView,
    handleDeleteSelected,
    handleCopySelected,
    handleToggleSelectionMode,
    handleToggleMiniMap,
    handleAutoLayout,
    handleExportSnapshot,
    handleResize,
  }
}
