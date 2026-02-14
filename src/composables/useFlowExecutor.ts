import { ref, type Ref } from 'vue'
import { useFlowAnimation, type LogicFlowInstance } from './useFlowAnimation'
import { useLogStore } from '@/stores/log'
import { useExecutionStore, type ExecutionPath } from '@/stores/execution'
import { executeNode, type NodeExecutionContext, type NodeExecutionResult } from '@/nodes/executors'

export interface FlowExecutorOptions {
  lf: Ref<LogicFlowInstance | null>
  nodeDelay?: number
  animationDuration?: number
}

export interface ExecutionNode {
  id: string
  type: string
  text?: string | { value: string }
  properties?: Record<string, any>
  processed: boolean
  hasConnection: boolean
}

export interface ExecutionEdge {
  id: string
  sourceNodeId: string
  targetNodeId: string
}

export interface FlowExecutionResult {
  success: boolean
  executedNodes: string[]
  executionPath: ExecutionPath[]
  error?: string
}

export function useFlowExecutor(options: FlowExecutorOptions) {
  const { lf, nodeDelay = 500, animationDuration = 300 } = options

  const isRunning = ref(false)
  const currentNodeId = ref<string | null>(null)
  const executionPath = ref<ExecutionPath[]>([])

  const flowAnimation = useFlowAnimation({
    lf,
    animationDuration,
  })

  const logStore = useLogStore()
  const executionStore = useExecutionStore()
  const { info, error, warning, debug } = logStore

  const getNodeText = (node: any): string => {
    if (!node) return ''
    const text = node.text
    return typeof text === 'string' ? text : text?.value || ''
  }

  const getConnectedNodeIds = (edges: ExecutionEdge[]): Set<string> => {
    const connectedIds = new Set<string>()
    edges.forEach(edge => {
      connectedIds.add(edge.sourceNodeId)
      connectedIds.add(edge.targetNodeId)
    })
    return connectedIds
  }

  const buildGraphData = () => {
    if (!lf.value) return null

    const graphData = lf.value.getGraphData() as any
    const nodes = graphData.nodes || []
    const edges = graphData.edges || []

    const connectedNodeIds = getConnectedNodeIds(edges)

    const nodeMap = new Map<string, ExecutionNode>()
    nodes.forEach((node: any) => {
      nodeMap.set(node.id, {
        ...node,
        processed: false,
        hasConnection: connectedNodeIds.has(node.id),
      })
    })

    const edgeMap = new Map<string, string[]>()
    edges.forEach((edge: any) => {
      if (!edgeMap.has(edge.sourceNodeId)) {
        edgeMap.set(edge.sourceNodeId, [])
      }
      edgeMap.get(edge.sourceNodeId)!.push(edge.targetNodeId)
    })

    const edgeIdMap = new Map<string, string>()
    edges.forEach((edge: any) => {
      const key = `${edge.sourceNodeId}-${edge.targetNodeId}`
      edgeIdMap.set(key, edge.id)
    })

    return { nodeMap, edgeMap, edgeIdMap, edges, connectedNodeIds }
  }

  const getStartNodes = (nodeMap: Map<string, ExecutionNode>, edges: ExecutionEdge[]): ExecutionNode[] => {
    const targetNodeIds = new Set(edges.map(e => e.targetNodeId))
    const startNodes: ExecutionNode[] = []

    nodeMap.forEach((node, nodeId) => {
      if (!targetNodeIds.has(nodeId) && node.hasConnection) {
        startNodes.push(node)
      }
    })

    return startNodes
  }

  const recordExecution = (
    nodeId: string,
    status: 'started' | 'completed' | 'error',
    edgeId?: string
  ) => {
    executionPath.value.push({
      nodeId,
      edgeId,
      timestamp: new Date(),
      status,
    })
    executionStore.recordExecution(nodeId, status, edgeId)
  }

  const executeFlowNode = async (
    node: ExecutionNode,
    nodeMap: Map<string, ExecutionNode>,
    edgeMap: Map<string, string[]>,
    edgeIdMap: Map<string, string>
  ): Promise<void> => {
    if (node.processed) return

    const nodeData = nodeMap.get(node.id)
    if (!nodeData) return

    nodeData.processed = true
    currentNodeId.value = node.id
    executionStore.setCurrentNode(node.id)

    recordExecution(node.id, 'started')

    let inputData: any
    const inputSource = nodeData.properties?.inputSource

    if (inputSource && executionStore.hasNodeOutput(inputSource)) {
      inputData = executionStore.getNodeOutput(inputSource)
      debug(`节点 ${getNodeText(nodeData)} 使用输入来源 ${inputSource} 的数据`)
    } else if (inputSource && !executionStore.hasNodeOutput(inputSource)) {
      debug(`节点 ${getNodeText(nodeData)} 配置了输入来源 ${inputSource}，但该节点尚未执行或无输出数据`)
      inputData = nodeData.properties?.data
    } else {
      inputData = nodeData.properties?.data
    }

    const context: NodeExecutionContext = {
      nodeId: nodeData.id,
      nodeType: nodeData.type,
      nodeText: getNodeText(nodeData),
      properties: nodeData.properties || {},
      inputData,
    }

    try {
      const result: NodeExecutionResult = await executeNode(context)

      if (!result.success) {
        recordExecution(node.id, 'error')
        return
      }

      nodeData.properties = nodeData.properties || {}
      nodeData.properties.data = result.outputData

      executionStore.setNodeOutput(nodeData.id, result.outputData)

      if (lf.value) {
        lf.value.setProperties(nodeData.id, nodeData.properties)
        if (nodeData.text) {
          lf.value.updateText(nodeData.id, typeof nodeData.text === 'string' ? nodeData.text : nodeData.text.value)
        }
      }

      recordExecution(node.id, 'completed')

    } catch (err) {
      error(`节点 ${getNodeText(nodeData)} 执行错误: ${err}`, { nodeId: node.id, nodeType: nodeData.type })
      recordExecution(node.id, 'error')
    }

    const nextNodeIds = edgeMap.get(node.id) || []
    for (const nextNodeId of nextNodeIds) {
      const edgeKey = `${node.id}-${nextNodeId}`
      const edgeId = edgeIdMap.get(edgeKey)

      if (edgeId) {
        flowAnimation.highlightEdge(edgeId)
      }

      await new Promise(resolve => setTimeout(resolve, nodeDelay))

      const nextNode = nodeMap.get(nextNodeId)
      if (nextNode && !nextNode.processed) {
        await executeFlowNode(nextNode, nodeMap, edgeMap, edgeIdMap)
      }

      if (edgeId) {
        flowAnimation.unhighlightEdge(edgeId)
      }
    }
  }

  const executeFlow = async (): Promise<FlowExecutionResult> => {
    if (!lf.value || isRunning.value) {
      return {
        success: false,
        executedNodes: [],
        executionPath: [],
        error: isRunning.value ? '流程正在执行中' : 'LogicFlow实例未初始化',
      }
    }

    isRunning.value = true
    executionPath.value = []
    executionStore.startExecution()
    flowAnimation.clearAllAnimations()

    const graphData = buildGraphData()
    if (!graphData) {
      isRunning.value = false
      return {
        success: false,
        executedNodes: [],
        executionPath: [],
        error: '无法获取流程图数据',
      }
    }

    const { nodeMap, edgeMap, edgeIdMap, edges, connectedNodeIds } = graphData

    debug(`流程执行开始，共 ${nodeMap.size} 个节点，${edges.length} 条连线`)

    const unconnectedNodes: string[] = []
    nodeMap.forEach((node, nodeId) => {
      if (!node.hasConnection) {
        unconnectedNodes.push(nodeId)
      }
    })

    if (unconnectedNodes.length > 0) {
      debug(`跳过 ${unconnectedNodes.length} 个未连接的节点: ${unconnectedNodes.join(', ')}`)
    }

    const startNodes = getStartNodes(nodeMap, edges)

    if (startNodes.length === 0) {
      warning('未找到起始节点（没有入边的节点）')
    }

    try {
      for (const startNode of startNodes) {
        await executeFlowNode(startNode, nodeMap, edgeMap, edgeIdMap)
      }

      const executedNodes = executionPath.value
        .filter(p => p.status === 'completed')
        .map(p => p.nodeId)

      info('流程执行完成', {
        executedCount: executedNodes.length,
        skippedCount: unconnectedNodes.length,
      })

      return {
        success: true,
        executedNodes,
        executionPath: executionPath.value,
      }
    } catch (err) {
      error(`流程执行错误: ${err}`)
      executionStore.setError(String(err))
      return {
        success: false,
        executedNodes: [],
        executionPath: executionPath.value,
        error: String(err),
      }
    } finally {
      isRunning.value = false
      currentNodeId.value = null
      executionStore.stopExecution()
      flowAnimation.clearAllAnimations()
    }
  }

  const stopExecution = () => {
    isRunning.value = false
    currentNodeId.value = null
    executionStore.stopExecution()
    flowAnimation.clearAllAnimations()
    warning('流程执行已停止')
  }

  const resetExecution = () => {
    executionPath.value = []
    currentNodeId.value = null
    executionStore.resetExecution()
    flowAnimation.clearAllAnimations()
  }

  return {
    isRunning,
    currentNodeId,
    executionPath,
    executeFlow,
    stopExecution,
    resetExecution,
    flowAnimation,
  }
}

export type { LogicFlowInstance }
