import { ref, type Ref, onBeforeUnmount } from 'vue'
import { useAppStore } from '@/stores/app'
import type { LogicFlowInstance } from '@/types/composables/flow'
import { COLORS } from '@/config/colors'
import { ANIMATION } from '@/config/ui'

export type { LogicFlowInstance }

interface FlowAnimationOptions {
  lf: Ref<LogicFlowInstance | null>
  animationDuration?: number
  animationColor?: string
}

export function useFlowAnimation(options: FlowAnimationOptions) {
  const { lf, animationDuration = 500, animationColor = COLORS.primary } = options
  const appStore = useAppStore()

  const activeEdges = ref<Set<string>>(new Set())
  const flowingEdges = ref<Set<string>>(new Set())
  const isAnimating = ref(false)

  let animationFrameId: number | null = null
  let lastFrameTime = 0
  const frameCount = ref(0)
  const fps = ref(0)

  const measureFPS = (timestamp: number) => {
    frameCount.value++

    if (timestamp - lastFrameTime >= 1000) {
      fps.value = frameCount.value
      frameCount.value = 0
      lastFrameTime = timestamp
    }

    if (activeEdges.value.size > 0 || flowingEdges.value.size > 0) {
      animationFrameId = requestAnimationFrame(measureFPS)
    }
  }

  const startFPSMonitor = () => {
    if (!animationFrameId) {
      lastFrameTime = performance.now()
      animationFrameId = requestAnimationFrame(measureFPS)
    }
  }

  const stopFPSMonitor = () => {
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId)
      animationFrameId = null
    }
  }

  const highlightEdge = (edgeId: string): boolean => {
    if (!lf.value || !appStore.enableAnimations) return false

    try {
      const edgeModel = lf.value.getEdgeModelById(edgeId)
      if (edgeModel) {
        // 避免频繁触发动画，检查是否已经在激活状态
        if (!activeEdges.value.has(edgeId)) {
          lf.value.openEdgeAnimation(edgeId)
          activeEdges.value.add(edgeId)
          startFPSMonitor()
        }
        return true
      }
    } catch (error) {
      console.warn(`Failed to highlight edge ${edgeId}:`, error)
    }
    return false
  }

  const unhighlightEdge = (edgeId: string): boolean => {
    if (!lf.value || !appStore.enableAnimations) return false

    try {
      lf.value.closeEdgeAnimation(edgeId)
      activeEdges.value.delete(edgeId)
      return true
    } catch (error) {
      console.warn(`Failed to unhighlight edge ${edgeId}:`, error)
    }
    return false
  }

  const highlightEdgeBetweenNodes = (sourceNodeId: string, targetNodeId: string): string | null => {
    if (!lf.value || !appStore.enableAnimations) return null

    const graphData = lf.value.getGraphData() as any
    const edges = graphData.edges || []

    const edge = edges.find((e: any) => e.sourceNodeId === sourceNodeId && e.targetNodeId === targetNodeId)

    if (edge && edge.id) {
      highlightEdge(edge.id)
      return edge.id
    }
    return null
  }

  const startFlowAnimation = (edgeId: string): boolean => {
    if (!lf.value || !appStore.enableAnimations) return false

    try {
      const edgeModel = lf.value.getEdgeModelById(edgeId)
      if (edgeModel) {
        if (!flowingEdges.value.has(edgeId)) {
          const dashSize = ANIMATION.EDGE_FLOW_DASH_SIZE || 10
          const gapSize = ANIMATION.EDGE_FLOW_GAP_SIZE || 5

          edgeModel.setStyles({
            stroke: COLORS.edgeFlow || COLORS.primary,
            strokeWidth: 2,
            strokeDasharray: `${dashSize} ${gapSize}`,
            strokeDashoffset: 0
          })

          lf.value.openEdgeAnimation(edgeId)
          flowingEdges.value.add(edgeId)
          startFPSMonitor()
        }
        return true
      }
    } catch (error) {
      console.warn(`Failed to start flow animation for edge ${edgeId}:`, error)
    }
    return false
  }

  const stopFlowAnimation = (edgeId: string): boolean => {
    if (!lf.value) return false

    try {
      // 避免频繁触发动画停止，检查是否在流动状态
      if (flowingEdges.value.has(edgeId)) {
        lf.value.closeEdgeAnimation(edgeId)

        const edgeModel = lf.value.getEdgeModelById(edgeId)
        if (edgeModel) {
          edgeModel.setStyles({
            stroke: '#bfbfbf',
            strokeWidth: 2,
            strokeDasharray: '',
            strokeDashoffset: 0
          })
        }

        flowingEdges.value.delete(edgeId)
      }
      return true
    } catch (error) {
      console.warn(`Failed to stop flow animation for edge ${edgeId}:`, error)
    }
    return false
  }

  const startFlowAnimationBetweenNodes = (sourceNodeId: string, targetNodeId: string): string | null => {
    if (!lf.value || !appStore.enableAnimations) return null

    const graphData = lf.value.getGraphData() as any
    const edges = graphData.edges || []

    const edge = edges.find((e: any) => e.sourceNodeId === sourceNodeId && e.targetNodeId === targetNodeId)

    if (edge && edge.id) {
      startFlowAnimation(edge.id)
      return edge.id
    }
    return null
  }

  const startFlowAnimationsFromSource = (sourceNodeId: string): string[] => {
    if (!lf.value || !appStore.enableAnimations) return []

    const graphData = lf.value.getGraphData() as any
    const edges = graphData.edges || []
    const sourceEdges = edges.filter((e: any) => e.sourceNodeId === sourceNodeId)

    const startedEdgeIds: string[] = []
    sourceEdges.forEach((edge: any) => {
      if (edge.id) {
        const success = startFlowAnimation(edge.id)
        if (success) {
          startedEdgeIds.push(edge.id)
        }
      }
    })

    return startedEdgeIds
  }

  const stopFlowAnimationsForSource = (sourceNodeId: string): void => {
    if (!lf.value) return

    const graphData = lf.value.getGraphData() as any
    const edges = graphData.edges || []
    const sourceEdges = edges.filter((e: any) => e.sourceNodeId === sourceNodeId)

    sourceEdges.forEach((edge: any) => {
      if (edge.id && flowingEdges.value.has(edge.id)) {
        stopFlowAnimation(edge.id)
      }
    })
  }

  const clearAllAnimations = (): void => {
    if (!lf.value || !appStore.enableAnimations) return

    flowingEdges.value.forEach(edgeId => {
      try {
        lf.value?.closeEdgeAnimation(edgeId)
        const edgeModel = lf.value?.getEdgeModelById(edgeId)
        if (edgeModel) {
          edgeModel.setStyles({
            stroke: '#bfbfbf',
            strokeWidth: 2,
            strokeDasharray: '',
            strokeDashoffset: 0
          })
        }
      } catch (error) {
        console.warn(`Failed to clear animation for edge ${edgeId}:`, error)
      }
    })

    activeEdges.value.forEach(edgeId => {
      try {
        lf.value?.closeEdgeAnimation(edgeId)
      } catch (error) {
        console.warn(`Failed to clear animation for edge ${edgeId}:`, error)
      }
    })

    flowingEdges.value.clear()
    activeEdges.value.clear()
    isAnimating.value = false
  }

  const animateEdgeWithCallback = async (edgeId: string, callback?: () => Promise<void> | void, duration?: number): Promise<void> => {
    if (!appStore.enableAnimations) {
      if (callback) {
        await callback()
      }
      return
    }

    const actualDuration = duration ?? animationDuration

    highlightEdge(edgeId)
    isAnimating.value = true

    if (callback) {
      await callback()
    }

    await new Promise(resolve => setTimeout(resolve, actualDuration))

    unhighlightEdge(edgeId)
    isAnimating.value = false
  }

  const getActiveEdges = (): string[] => {
    return Array.from(activeEdges.value)
  }

  const setEdgeAnimationStyle = (
    edgeId: string,
    style: {
      stroke?: string
      strokeDasharray?: string
      animationDuration?: string
    }
  ): boolean => {
    if (!lf.value) return false

    try {
      const edgeModel = lf.value.getEdgeModelById(edgeId)
      if (edgeModel && edgeModel.setStyles) {
        edgeModel.setStyles({
          stroke: style.stroke || animationColor,
          strokeDasharray: style.strokeDasharray || '5 5'
        })
        return true
      }
    } catch (error) {
      console.warn(`Failed to set animation style for edge ${edgeId}:`, error)
    }
    return false
  }

  onBeforeUnmount(() => {
    clearAllAnimations()
    stopFPSMonitor()
  })

  return {
    activeEdges,
    flowingEdges,
    isAnimating,
    fps,
    highlightEdge,
    unhighlightEdge,
    highlightEdgeBetweenNodes,
    startFlowAnimation,
    stopFlowAnimation,
    startFlowAnimationBetweenNodes,
    startFlowAnimationsFromSource,
    stopFlowAnimationsForSource,
    clearAllAnimations,
    animateEdgeWithCallback,
    getActiveEdges,
    setEdgeAnimationStyle,
    startFPSMonitor,
    stopFPSMonitor
  }
}
