import { ref, type Ref } from 'vue'
import { useAppStore } from '@/stores/app'

export interface LogicFlowInstance {
  getGraphData(): any
  getEdgeModelById(id: string): any
  openEdgeAnimation(id: string): void
  closeEdgeAnimation(id: string): void
  setProperties(id: string, properties: Record<string, any>): void
  updateText(id: string, text: string): void
}

export interface FlowAnimationOptions {
  lf: Ref<LogicFlowInstance | null>
  animationDuration?: number
  animationColor?: string
}

export interface EdgeAnimationState {
  activeEdges: Set<string>
  isAnimating: boolean
}

export function useFlowAnimation(options: FlowAnimationOptions) {
  const { lf, animationDuration = 500, animationColor = '#1890ff' } = options
  const appStore = useAppStore()

  const activeEdges = ref<Set<string>>(new Set())
  const isAnimating = ref(false)

  const highlightEdge = (edgeId: string): boolean => {
    if (!lf.value || !appStore.enableAnimations) return false

    try {
      const edgeModel = lf.value.getEdgeModelById(edgeId)
      if (edgeModel) {
        lf.value.openEdgeAnimation(edgeId)
        activeEdges.value.add(edgeId)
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

    const edge = edges.find((e: any) =>
      e.sourceNodeId === sourceNodeId && e.targetNodeId === targetNodeId
    )

    if (edge && edge.id) {
      highlightEdge(edge.id)
      return edge.id
    }
    return null
  }

  const clearAllAnimations = (): void => {
    if (!lf.value || !appStore.enableAnimations) return

    activeEdges.value.forEach(edgeId => {
      try {
        lf.value?.closeEdgeAnimation(edgeId)
      } catch (error) {
        console.warn(`Failed to clear animation for edge ${edgeId}:`, error)
      }
    })

    activeEdges.value.clear()
    isAnimating.value = false
  }

  const animateEdgeWithCallback = async (
    edgeId: string,
    callback?: () => Promise<void> | void,
    duration?: number
  ): Promise<void> => {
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

  const setEdgeAnimationStyle = (edgeId: string, style: {
    stroke?: string
    strokeDasharray?: string
    animationDuration?: string
  }): boolean => {
    if (!lf.value) return false

    try {
      const edgeModel = lf.value.getEdgeModelById(edgeId)
      if (edgeModel && edgeModel.setStyles) {
        edgeModel.setStyles({
          stroke: style.stroke || animationColor,
          strokeDasharray: style.strokeDasharray || '5 5',
        })
        return true
      }
    } catch (error) {
      console.warn(`Failed to set animation style for edge ${edgeId}:`, error)
    }
    return false
  }

  return {
    activeEdges,
    isAnimating,
    highlightEdge,
    unhighlightEdge,
    highlightEdgeBetweenNodes,
    clearAllAnimations,
    animateEdgeWithCallback,
    getActiveEdges,
    setEdgeAnimationStyle,
  }
}
