import { ref, type Ref, watch } from 'vue'
import { useFlowAnimation, type LogicFlowInstance } from './useFlowAnimation'
import { useLogStore } from '@/stores/log'
import { useExecutionStore, type ExecutionPath } from '@/stores/execution'
import { useAppStore } from '@/stores/app'
import { executeNode, type NodeExecutionContext, type NodeExecutionResult } from '@/nodes/executors'
import { AsyncTaskRunner, type AsyncTaskOptions } from '@/utils/asyncTask'
import { performanceMonitor } from '@/utils/performanceMonitor'

interface NodeUpdate {
  id: string
  properties?: Record<string, any>
  text?: string
}

class BatchUpdater {
  private updates: Map<string, NodeUpdate> = new Map()
  private isScheduled: boolean = false
  private lf: LogicFlowInstance | null = null

  constructor(lf: Ref<LogicFlowInstance | null>) {
    watch(
      lf,
      newLf => {
        this.lf = newLf
      },
      { immediate: true }
    )
  }

  addUpdate(nodeId: string, properties?: Record<string, any>, text?: string) {
    const existing = this.updates.get(nodeId) || { id: nodeId }
    const update: NodeUpdate = {
      id: nodeId,
      properties: properties || existing.properties,
      text: text || existing.text
    }
    this.updates.set(nodeId, update)
    this.scheduleUpdate()
  }

  private scheduleUpdate() {
    if (!this.isScheduled) {
      this.isScheduled = true
      setTimeout(() => {
        this.executeUpdates()
      }, 0)
    }
  }

  private executeUpdates() {
    if (!this.lf || this.updates.size === 0) {
      this.isScheduled = false
      return
    }

    this.updates.forEach(update => {
      if (update.properties) {
        try {
          this.lf?.setProperties(update.id, update.properties)
        } catch (error) {
          console.warn(`Failed to update properties for node ${update.id}:`, error)
        }
      }
      if (update.text) {
        try {
          this.lf?.updateText(update.id, update.text)
        } catch (error) {
          console.warn(`Failed to update text for node ${update.id}:`, error)
        }
      }
    })

    this.updates.clear()
    this.isScheduled = false
  }

  clear() {
    this.updates.clear()
    this.isScheduled = false
  }
}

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
  sourceAnchorId?: string
  targetAnchorId?: string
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

  const batchUpdater = new BatchUpdater(lf)

  const flowAnimation = useFlowAnimation({
    lf,
    animationDuration
  })

  const logStore = useLogStore()
  const executionStore = useExecutionStore()
  const appStore = useAppStore()
  const { info, error: logError, warning, debug } = logStore

  // 根据节点数量动态调整延迟
  const getDynamicNodeDelay = (nodeCount: number): number => {
    if (nodeCount < 10) {
      return nodeDelay
    } else if (nodeCount < 50) {
      return Math.max(100, nodeDelay * 0.7)
    } else if (nodeCount < 100) {
      return Math.max(50, nodeDelay * 0.5)
    } else {
      return Math.max(20, nodeDelay * 0.3)
    }
  }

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
    const nodeCount = nodes.length

    const connectedNodeIds = getConnectedNodeIds(edges)

    const nodeMap = new Map<string, ExecutionNode>()
    nodes.forEach((node: any) => {
      nodeMap.set(node.id, {
        ...node,
        processed: false,
        hasConnection: connectedNodeIds.has(node.id)
      })
    })

    const edgeMap = new Map<string, ExecutionEdge[]>()
    edges.forEach((edge: any) => {
      if (!edgeMap.has(edge.sourceNodeId)) {
        edgeMap.set(edge.sourceNodeId, [])
      }
      edgeMap.get(edge.sourceNodeId)!.push({
        id: edge.id,
        sourceNodeId: edge.sourceNodeId,
        targetNodeId: edge.targetNodeId,
        sourceAnchorId: edge.sourceAnchorId,
        targetAnchorId: edge.targetAnchorId
      })
    })

    const edgeIdMap = new Map<string, string>()
    edges.forEach((edge: any) => {
      const key = `${edge.sourceNodeId}-${edge.targetNodeId}`
      edgeIdMap.set(key, edge.id)
    })

    const nodeDependencies = new Map<string, string[]>()
    edges.forEach((edge: any) => {
      if (!nodeDependencies.has(edge.targetNodeId)) {
        nodeDependencies.set(edge.targetNodeId, [])
      }
      nodeDependencies.get(edge.targetNodeId)!.push(edge.sourceNodeId)
    })

    return { nodeMap, edgeMap, edgeIdMap, edges, connectedNodeIds, nodeDependencies, nodeCount }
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

  const recordExecution = (nodeId: string, status: 'started' | 'completed' | 'error', edgeId?: string) => {
    executionPath.value.push({
      nodeId,
      edgeId,
      timestamp: new Date(),
      status
    })
    executionStore.recordExecution(nodeId, status, edgeId)
  }

  const checkNodeDependencies = (nodeId: string, nodeMap: Map<string, ExecutionNode>): boolean => {
    const dependencies = executionStore.getNodeDependencies(nodeId)
    return dependencies.every(depNodeId => {
      const depNode = nodeMap.get(depNodeId)
      return depNode && depNode.processed
    })
  }

  const executeFlowNode = async (node: ExecutionNode, nodeMap: Map<string, ExecutionNode>, edgeMap: Map<string, ExecutionEdge[]>, edgeIdMap: Map<string, string>, dynamicNodeDelay: number = nodeDelay): Promise<void> => {
    if (node.processed) return

    if (!checkNodeDependencies(node.id, nodeMap)) return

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
    } else if (inputSource && !executionStore.hasNodeOutput(inputSource)) {
      inputData = nodeData.properties?.data
    } else {
      inputData = nodeData.properties?.data
    }

    const context: NodeExecutionContext = {
      nodeId: nodeData.id,
      nodeType: nodeData.type,
      nodeText: getNodeText(nodeData),
      properties: nodeData.properties || {},
      inputData
    }

    const inputSize = typeof inputData === 'object' ? JSON.stringify(inputData).length : String(inputData).length

    const startTime = performance.now()

    let executionResult: NodeExecutionResult | null = null

    let nodeTimeout = nodeData.properties?.timeout || 30000

    if (nodeData.type === 'delay-logic') {
      const delayTimeout = nodeData.properties?.timeout || 1000
      const units = nodeData.properties?.units || 'milliseconds'
      let delayMs: number

      switch (units) {
        case 'seconds':
          delayMs = delayTimeout * 1000
          break
        case 'minutes':
          delayMs = delayTimeout * 60000
          break
        case 'milliseconds':
        default:
          delayMs = delayTimeout
      }

      nodeTimeout = Math.max(delayMs + 5000, 10000)
    }

    const taskOptions: AsyncTaskOptions<NodeExecutionResult> = {
      timeout: nodeTimeout,
      retries: nodeData.properties?.retries || 0,
      retryDelay: nodeData.properties?.retryDelay || 1000,
      onError: (err, attempt) => {
        const duration = performance.now() - startTime
        performanceMonitor.recordNodeExecution(node.id, nodeData.type, duration, inputSize)
        logError(`节点 ${getNodeText(nodeData)} 执行错误 (尝试 ${attempt}): ${err}`, {
          nodeId: node.id,
          nodeType: nodeData.type,
          attempt,
          duration
        })
      },
      onSuccess: result => {
        executionResult = result
        const duration = performance.now() - startTime

        if (!result.success) {
          performanceMonitor.recordNodeExecution(node.id, nodeData.type, duration, inputSize)
          recordExecution(node.id, 'error')
          return
        }

        nodeData.properties = nodeData.properties || {}
        nodeData.properties.data = result.outputData

        const outputSize = typeof result.outputData === 'object' ? JSON.stringify(result.outputData).length : String(result.outputData).length

        performanceMonitor.recordNodeExecution(node.id, nodeData.type, duration, inputSize, outputSize)

        executionStore.setNodeOutput(nodeData.id, result.outputData)

        batchUpdater.addUpdate(nodeData.id, nodeData.properties, nodeData.text ? (typeof nodeData.text === 'string' ? nodeData.text : nodeData.text.value) : undefined)

        recordExecution(node.id, 'completed')
      },
      onComplete: () => {
        currentNodeId.value = null
        executionStore.setCurrentNode(null)
      }
    }

    await AsyncTaskRunner.run(() => executeNode(context), taskOptions)

    const nextEdges = edgeMap.get(node.id) || []

    let edgesToExecute: ExecutionEdge[] = nextEdges

    if (nodeData.type === 'condition-logic') {
      const result = executionResult as NodeExecutionResult | null
      if (result?.success && result.outputData) {
        const conditionResult = result.outputData.result
        debug(`条件判断节点 ${getNodeText(nodeData)}: 条件结果 = ${conditionResult}`, {
          nodeId: node.id,
          nodeType: nodeData.type,
          conditionResult,
          outputData: result.outputData
        })

        edgesToExecute = nextEdges.filter(edge => {
          if (!edge.sourceAnchorId) return true

          const isTrueBranch = edge.sourceAnchorId.includes('_output_true')
          const isFalseBranch = edge.sourceAnchorId.includes('_output_false')

          if (conditionResult === true && isTrueBranch) {
            debug(`条件判断节点: 选择 true 分支 -> ${edge.targetNodeId}`, {
              nodeId: node.id,
              edgeId: edge.id,
              branch: 'true'
            })
            return true
          }
          if (conditionResult === false && isFalseBranch) {
            debug(`条件判断节点: 选择 false 分支 -> ${edge.targetNodeId}`, {
              nodeId: node.id,
              edgeId: edge.id,
              branch: 'false'
            })
            return true
          }
          return false
        })
      }
    }

    if (nodeData.type === 'switch-logic') {
      const result = executionResult as NodeExecutionResult | null
      if (result?.success && result.outputData) {
        const matchedIndex = result.outputData.matchedIndex
        debug(`开关节点 ${getNodeText(nodeData)}: 匹配索引 = ${matchedIndex}`, {
          nodeId: node.id,
          nodeType: nodeData.type,
          matchedIndex,
          outputData: result.outputData
        })

        edgesToExecute = nextEdges.filter(edge => {
          if (!edge.sourceAnchorId) return true

          if (matchedIndex === -1) {
            const isDefaultBranch = edge.sourceAnchorId.includes('_output_default')
            if (isDefaultBranch) {
              debug(`开关节点: 选择默认分支 -> ${edge.targetNodeId}`, {
                nodeId: node.id,
                edgeId: edge.id,
                branch: 'default'
              })
              return true
            }
            return false
          }

          const expectedAnchorId = `_output_${matchedIndex}`
          if (edge.sourceAnchorId.includes(expectedAnchorId)) {
            debug(`开关节点: 选择分支 ${matchedIndex} -> ${edge.targetNodeId}`, {
              nodeId: node.id,
              edgeId: edge.id,
              branch: matchedIndex
            })
            return true
          }
          return false
        })
      }
    }

    const nextNodeTasks = edgesToExecute.map(async edge => {
      const edgeId = edge.id

      if (edgeId && appStore.enableAnimations) {
        flowAnimation.highlightEdge(edgeId)
      }

      if (appStore.enableAnimations) {
        await new Promise(resolve => setTimeout(resolve, dynamicNodeDelay))
      }

      const nextNode = nodeMap.get(edge.targetNodeId)
      if (nextNode && !nextNode.processed) {
        await executeFlowNode(nextNode, nodeMap, edgeMap, edgeIdMap, dynamicNodeDelay)
      }

      if (edgeId && appStore.enableAnimations) {
        flowAnimation.unhighlightEdge(edgeId)
      }
    })

    await Promise.all(nextNodeTasks)
  }

  const executeFlow = async (): Promise<FlowExecutionResult> => {
    if (!lf.value || isRunning.value) {
      return {
        success: false,
        executedNodes: [],
        executionPath: [],
        error: isRunning.value ? '流程正在执行中' : 'LogicFlow实例未初始化'
      }
    }

    // 开始流程执行性能监控
    performanceMonitor.startOperation('flow:execute')

    isRunning.value = true
    executionPath.value = []
    executionStore.startExecution()
    flowAnimation.clearAllAnimations()

    const graphData = buildGraphData()
    if (!graphData) {
      isRunning.value = false
      performanceMonitor.endOperation('flow:execute', { error: '无法获取流程图数据' })
      return {
        success: false,
        executedNodes: [],
        executionPath: [],
        error: '无法获取流程图数据'
      }
    }

    const { nodeMap, edgeMap, edgeIdMap, edges, connectedNodeIds, nodeDependencies, nodeCount } = graphData
    executionStore.setNodeDependencies(nodeDependencies)

    // 计算动态节点延迟
    const dynamicNodeDelay = getDynamicNodeDelay(nodeCount)

    const unconnectedNodes: string[] = []
    nodeMap.forEach((node, nodeId) => {
      if (!node.hasConnection) {
        unconnectedNodes.push(nodeId)
      }
    })

    const startNodes = getStartNodes(nodeMap, edges)

    if (startNodes.length === 0) {
      warning('未找到起始节点（没有入边的节点）')
    }

    const flowTask = async (): Promise<FlowExecutionResult> => {
      // 记录节点执行性能
      performanceMonitor.startOperation('flow:nodes:execute')

      const startNodeTasks = startNodes.map(startNode => executeFlowNode(startNode, nodeMap, edgeMap, edgeIdMap, dynamicNodeDelay))
      await Promise.all(startNodeTasks)

      performanceMonitor.endOperation('flow:nodes:execute', {
        nodeCount,
        startNodeCount: startNodes.length,
        edgeCount: edges.length
      })

      const executedNodes = executionPath.value.filter(p => p.status === 'completed').map(p => p.nodeId)

      return {
        success: true,
        executedNodes,
        executionPath: executionPath.value
      }
    }

    const taskOptions: AsyncTaskOptions<FlowExecutionResult> = {
      timeout: 600000, // 10分钟超时
      retries: 0,
      onError: err => {
        logError(`流程执行错误: ${err}`)
        executionStore.setError(String(err))
        performanceMonitor.endOperation('flow:execute', { error: String(err) })
        performanceMonitor.logSummary()
      },
      onComplete: () => {
        isRunning.value = false
        currentNodeId.value = null
        executionStore.stopExecution()
        flowAnimation.clearAllAnimations()
        batchUpdater.clear()
        performanceMonitor.endOperation('flow:execute')
        performanceMonitor.logSummary()
      }
    }

    const result = await AsyncTaskRunner.run(flowTask, taskOptions)

    if (result.success) {
      return result.result!
    } else {
      return {
        success: false,
        executedNodes: [],
        executionPath: executionPath.value,
        error: String(result.error)
      }
    }
  }

  const executeFlowFromBreakpoint = async (): Promise<FlowExecutionResult> => {
    if (!lf.value || isRunning.value) {
      return {
        success: false,
        executedNodes: [],
        executionPath: [],
        error: isRunning.value ? '流程正在执行中' : 'LogicFlow实例未初始化'
      }
    }

    const breakpoint = executionStore.getBreakpoint()
    if (!breakpoint) {
      return {
        success: false,
        executedNodes: [],
        executionPath: [],
        error: '没有找到断点信息'
      }
    }

    // 开始流程执行性能监控
    performanceMonitor.startOperation('flow:execute:breakpoint')

    isRunning.value = true
    executionPath.value = [...breakpoint.executionPath]
    executionStore.startExecutionFromBreakpoint(breakpoint)
    flowAnimation.clearAllAnimations()

    const graphData = buildGraphData()
    if (!graphData) {
      isRunning.value = false
      performanceMonitor.endOperation('flow:execute:breakpoint', { error: '无法获取流程图数据' })
      performanceMonitor.logSummary()
      return {
        success: false,
        executedNodes: [],
        executionPath: [],
        error: '无法获取流程图数据'
      }
    }

    const { nodeMap, edgeMap, edgeIdMap, edges, connectedNodeIds, nodeDependencies, nodeCount } = graphData
    executionStore.setNodeDependencies(nodeDependencies)

    // 计算动态节点延迟
    const dynamicNodeDelay = getDynamicNodeDelay(nodeCount)

    nodeMap.forEach((node, nodeId) => {
      const hasExecuted = breakpoint.executionPath.some(path => path.nodeId === nodeId && path.status === 'completed')
      if (hasExecuted) {
        node.processed = true
      }
    })

    const unconnectedNodes: string[] = []
    nodeMap.forEach((node, nodeId) => {
      if (!node.hasConnection) {
        unconnectedNodes.push(nodeId)
      }
    })

    const startNodes = getStartNodes(nodeMap, edges)

    const flowTask = async (): Promise<FlowExecutionResult> => {
      // 记录节点执行性能
      performanceMonitor.startOperation('flow:nodes:execute:breakpoint')

      const startNodeTasks = startNodes.map(startNode => executeFlowNode(startNode, nodeMap, edgeMap, edgeIdMap, dynamicNodeDelay))
      await Promise.all(startNodeTasks)

      performanceMonitor.endOperation('flow:nodes:execute:breakpoint', {
        nodeCount,
        startNodeCount: startNodes.length,
        edgeCount: edges.length,
        resumedFromBreakpoint: true
      })

      const executedNodes = executionPath.value.filter(p => p.status === 'completed').map(p => p.nodeId)

      return {
        success: true,
        executedNodes,
        executionPath: executionPath.value
      }
    }

    const taskOptions: AsyncTaskOptions<FlowExecutionResult> = {
      timeout: 600000, // 10分钟超时
      retries: 0,
      onError: err => {
        logError(`流程执行错误: ${err}`)
        executionStore.setError(String(err))
        performanceMonitor.endOperation('flow:execute:breakpoint', { error: String(err) })
        performanceMonitor.logSummary()
      },
      onComplete: () => {
        isRunning.value = false
        currentNodeId.value = null
        executionStore.stopExecution()
        flowAnimation.clearAllAnimations()
        batchUpdater.clear()
        performanceMonitor.endOperation('flow:execute:breakpoint')
        performanceMonitor.logSummary()
      }
    }

    const result = await AsyncTaskRunner.run(flowTask, taskOptions)

    if (result.success) {
      executionStore.clearBreakpoint()
      return result.result!
    } else {
      return {
        success: false,
        executedNodes: [],
        executionPath: executionPath.value,
        error: String(result.error)
      }
    }
  }

  const stopExecution = () => {
    isRunning.value = false
    currentNodeId.value = null
    executionStore.stopExecution()
    flowAnimation.clearAllAnimations()
    batchUpdater.clear()
    performanceMonitor.clear()
    warning('流程执行已停止')
  }

  const pauseExecution = () => {
    if (!currentNodeId.value) {
      warning('没有正在执行的节点')
      return
    }

    isRunning.value = false
    executionStore.pauseExecution(currentNodeId.value)
    flowAnimation.clearAllAnimations()
    batchUpdater.clear()
    info(`流程执行已暂停，断点设置在节点: ${currentNodeId.value}`)
  }

  const resetExecution = () => {
    executionPath.value = []
    currentNodeId.value = null
    executionStore.resetExecution()
    flowAnimation.clearAllAnimations()
    batchUpdater.clear()
    performanceMonitor.clear()
  }

  return {
    isRunning,
    currentNodeId,
    executionPath,
    executeFlow,
    executeFlowFromBreakpoint,
    stopExecution,
    pauseExecution,
    resetExecution,
    flowAnimation
  }
}

export type { LogicFlowInstance }
