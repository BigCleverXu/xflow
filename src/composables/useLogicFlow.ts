import { ref, shallowRef, onMounted, onBeforeUnmount, type Ref } from 'vue'
import LogicFlow from '@logicflow/core'
import '@logicflow/core/dist/index.css'
import '@logicflow/extension/lib/style/index.css'
import { DndPanel, SelectionSelect, MiniMap } from '@logicflow/extension'
import { registerAllNodes } from '@/nodes'
import { useAppStore } from '@/stores/app'
import { useFlowStore } from '@/stores/flow'
import { useLogStore } from '@/stores/log'
import { toast } from 'vue-sonner'
import { validateEdgeConnection, getNodeById, createDefaultFlowData, isProtectedNode } from '@/utils/flowUtils'
import { getProtectedNodeName } from '@/config/nodeConstants'
import { COLORS } from '@/config/colors'
import { ANIMATION } from '@/config/ui'

interface UseLogicFlowOptions {
  containerRef: Ref<HTMLElement | null>
  disabled?: boolean
  onLfReady?: (lf: LogicFlow) => void
}

export function useLogicFlow(options: UseLogicFlowOptions) {
  const { containerRef, disabled = false, onLfReady } = options

  const appStore = useAppStore()
  const flowStore = useFlowStore()
  const logStore = useLogStore()

  const lfInstance = shallowRef<LogicFlow | null>(null)
  const isProcessingNodeClick = ref(false)
  const isDragging = ref(false)
  let nodeClickTimer: ReturnType<typeof setTimeout> | null = null

  const contextMenuVisible = ref(false)
  const contextMenuPosition = ref({ x: 0, y: 0 })
  const contextMenuEdgeId = ref<string>('')

  const { setStatusText } = appStore
  const { selectNode, updateGraphData } = flowStore
  const { warning } = logStore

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
        nodeText: {
          fontSize: 14,
          fill: '#262626'
        },
        edgeText: {
          fontSize: 12,
          fill: '#666',
          textWidth: 100
        },
        bezier: {
          strokeWidth: 2,
          stroke: '#bfbfbf',
          strokeDasharray: '',
          hoverStroke: COLORS.primary,
          selectedStroke: COLORS.primary
        },
        outline: {
          stroke: 'transparent',
          strokeWidth: 0
        }
      },
      edgeEditable: false,
      nodeTextEdit: false,
      edgeTextEdit: false,
      allowRotation: false,
      allowResize: false,
      isSilentMode: disabled,
      stopScrollGraph: disabled,
      stopZoomGraph: disabled,
      stopMoveGraph: disabled
    })

    registerAllNodes(lf)

    const defaultData = createDefaultFlowData({
      containerWidth: containerRef.value.clientWidth,
      containerHeight: containerRef.value.clientHeight
    })
    lf.render(defaultData)

    setupEventListeners(lf)

    lfInstance.value = lf
    flowStore.setLfInstance(lf)

    if (appStore.isSelectionMode) {
      lf.openSelectionSelect()
    }

    onLfReady?.(lf)
  }

  const setupEventListeners = (lf: LogicFlow) => {
    lf.on('node:click', ({ data }) => {
      if (isDragging.value) return
      isProcessingNodeClick.value = true
      if (nodeClickTimer) {
        clearTimeout(nodeClickTimer)
      }
      selectNode(data)
      nodeClickTimer = setTimeout(() => {
        isProcessingNodeClick.value = false
      }, 100)
    })

    lf.on('node:drag', () => {
      isDragging.value = true
      setStatusText('正在拖拽节点')
    })

    lf.on('node:drop', () => {
      isDragging.value = false
      setStatusText('节点已放置')
      updateGraphData()
    })

    lf.on('edge:click', () => {
      setStatusText('选中连线')
    })

    lf.on('edge:contextmenu', ({ data, e }: { data: any; e: MouseEvent }) => {
      e.preventDefault()
      contextMenuEdgeId.value = data.id
      contextMenuPosition.value = { x: e.clientX, y: e.clientY }
      contextMenuVisible.value = true
      setStatusText('右键点击连线')
    })

    const closeContextMenu = () => {
      contextMenuVisible.value = false
    }

    lf.on('blank:click', closeContextMenu)
    lf.on('edge:click', closeContextMenu)
    lf.on('node:click', closeContextMenu)

    lf.on('edge:add', ({ data }: any) => {
      const sourceNode = getNodeById(lf, data.sourceNodeId)
      const targetNode = getNodeById(lf, data.targetNodeId)

      if (sourceNode && targetNode) {
        const validation = validateEdgeConnection(
          sourceNode,
          targetNode,
          data.sourceAnchorId,
          data.targetAnchorId
        )

        if (validation.error) {
          toast.error('连接错误', { description: validation.error })
          setStatusText(`错误: ${validation.error}`)
          lf.deleteEdge(data.id)
          return
        }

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
      updateGraphData()
    })

    lf.on('edge:delete', () => {
      setStatusText('连线已删除')
      updateGraphData()
    })

    lf.on('node:delete', ({ data }: any) => {
      if (flowStore.selectedNode && flowStore.selectedNode.id === data.id) {
        selectNode(null)
      }
      setStatusText('节点已删除')
      updateGraphData()
    })

    lf.on('node:before-delete', ({ data }: any) => {
      if (isProtectedNode(data.type)) {
        const nodeName = getProtectedNodeName(data.type)
        toast.error(`${nodeName}不可删除`, { description: '开始节点和结束节点是流程的必需节点，无法删除' })
        setStatusText(`${nodeName}不可删除`)
        return false
      }
      return true
    })

    lf.on('blank:click', () => {
      if (isProcessingNodeClick.value) {
        return
      }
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
  }

  const deleteEdgeWithFeedback = async (edgeId: string): Promise<void> => {
    if (!lfInstance.value) return

    const edgeModel = lfInstance.value.getEdgeModelById(edgeId)
    if (!edgeModel) return

    try {
      edgeModel.setStyles({
        stroke: '#ef4444',
        strokeWidth: 3
      })

      const flashCount = 3
      for (let i = 0; i < flashCount; i++) {
        await new Promise(resolve => setTimeout(resolve, ANIMATION.EDGE_FLASH_DURATION))
        edgeModel.setStyles({
          stroke: '#ef4444',
          strokeWidth: 3,
          strokeOpacity: 0.3
        })
        await new Promise(resolve => setTimeout(resolve, ANIMATION.EDGE_FLASH_DURATION))
        edgeModel.setStyles({
          stroke: '#ef4444',
          strokeWidth: 3,
          strokeOpacity: 1
        })
      }

      edgeModel.setStyles({
        stroke: '#ef4444',
        strokeWidth: 2,
        strokeDasharray: '5,5',
        strokeOpacity: 0.7
      })

      await new Promise(resolve => setTimeout(resolve, ANIMATION.EDGE_FLASH_DURATION))

      edgeModel.setStyles({
        strokeOpacity: 0.4
      })

      await new Promise(resolve => setTimeout(resolve, ANIMATION.EDGE_FLASH_DURATION))

      edgeModel.setStyles({
        strokeOpacity: 0.1
      })

      await new Promise(resolve => setTimeout(resolve, ANIMATION.EDGE_FLASH_DURATION))

      lfInstance.value.deleteEdge(edgeId)
    } catch (error) {
      console.error('Failed to delete edge:', error)
      lfInstance.value.deleteEdge(edgeId)
    }
  }

  const closeContextMenu = () => {
    contextMenuVisible.value = false
  }

  const destroyLogicFlow = () => {
    if (nodeClickTimer) {
      clearTimeout(nodeClickTimer)
      nodeClickTimer = null
    }
    if (lfInstance.value) {
      lfInstance.value.destroy()
    }
  }

  onMounted(() => {
    initLogicFlow()
  })

  onBeforeUnmount(() => {
    destroyLogicFlow()
  })

  return {
    lfInstance,
    contextMenuVisible,
    contextMenuPosition,
    contextMenuEdgeId,
    deleteEdgeWithFeedback,
    closeContextMenu
  }
}
