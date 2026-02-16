import { defineStore } from 'pinia'
import { ref, shallowRef, computed, watch } from 'vue'
import type LogicFlow from '@logicflow/core'

export interface FlowNode {
  id: string
  type: string
  x: number
  y: number
  text?: string | { value: string }
  properties?: Record<string, any>
}

export interface FlowEdge {
  id: string
  sourceNodeId: string
  targetNodeId: string
  text?: string
}

export interface GraphData {
  nodes: FlowNode[]
  edges: FlowEdge[]
}

export const useFlowStore = defineStore('flow', () => {
  const lfInstance = shallowRef<LogicFlow | null>(null)
  const selectedNode = ref<FlowNode | null>(null)
  const graphData = shallowRef<GraphData | null>(null)

  const nodeCount = computed(() => graphData.value?.nodes?.length || 0)
  const edgeCount = computed(() => graphData.value?.edges?.length || 0)
  const hasInstance = computed(() => lfInstance.value !== null)
  const hasSelection = computed(() => selectedNode.value !== null)

  const setLfInstance = (instance: LogicFlow | null) => {
    lfInstance.value = instance
  }

  const selectNode = (node: FlowNode | null) => {
    selectedNode.value = node
  }

  const updateGraphData = () => {
    if (!lfInstance.value) {
      graphData.value = null
      return
    }
    const data = lfInstance.value.getGraphData() as GraphData
    // 创建新的对象引用，确保shallowRef正确更新
    graphData.value = {
      nodes: [...(data.nodes || [])],
      edges: [...(data.edges || [])]
    }
  }

  const updateSelectedNode = (updates: Partial<FlowNode>) => {
    if (!selectedNode.value) return
    selectedNode.value = { ...selectedNode.value, ...updates }
  }

  const clearSelection = () => {
    selectedNode.value = null
  }

  const getNodeById = (nodeId: string): FlowNode | undefined => {
    return graphData.value?.nodes?.find(node => node.id === nodeId)
  }

  const getEdgeById = (edgeId: string): FlowEdge | undefined => {
    return graphData.value?.edges?.find(edge => edge.id === edgeId)
  }

  const getNodesByType = (nodeType: string): FlowNode[] => {
    return graphData.value?.nodes?.filter(node => node.type === nodeType) || []
  }

  const getConnectedEdges = (nodeId: string): FlowEdge[] => {
    return graphData.value?.edges?.filter(
      edge => edge.sourceNodeId === nodeId || edge.targetNodeId === nodeId
    ) || []
  }

  const $reset = () => {
    lfInstance.value = null
    selectedNode.value = null
    graphData.value = null
  }

  return {
    lfInstance,
    selectedNode,
    graphData,
    nodeCount,
    edgeCount,
    hasInstance,
    hasSelection,
    setLfInstance,
    selectNode,
    updateGraphData,
    updateSelectedNode,
    clearSelection,
    getNodeById,
    getEdgeById,
    getNodesByType,
    getConnectedEdges,
    $reset
  }
})
