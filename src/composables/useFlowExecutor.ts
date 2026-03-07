import { ref, type Ref, watch, computed } from 'vue'
import { useFlowAnimation, type LogicFlowInstance } from './useFlowAnimation'
import { useLogStore } from '@/stores/log'
import { useExecutionStore, type ExecutionPath } from '@/stores/execution'
import { useAppStore } from '@/stores/app'
import { executeNode, type NodeExecutionContext, type NodeExecutionResult } from '@/nodes/executors'
import { AsyncTaskRunner, type AsyncTaskOptions } from '@/utils/asyncTask'
import { performanceMonitor } from '@/utils/performanceMonitor'
import { toMillis, toDate } from '@/utils/dateUtils'
import { workflowExecutionApi } from '@/api/workflow-execution'
import type { WorkflowExecution, ExecutionStatus } from '@/types/api/index'

export type ExecuteMode = 'local' | 'backend'

export interface BackendExecutionProgress {
  executionId: string
  status: ExecutionStatus
  currentNodeId?: string
  completedNodes: number
  totalNodes: number
  percentage: number
  startTime?: string
  endTime?: string
  errorMessage?: string
}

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

interface FlowExecutorOptions {
  lf: Ref<LogicFlowInstance | null>
  nodeDelay?: number
  animationDuration?: number
  traceId?: string
  executeMode?: ExecuteMode
  workflowId?: string
  versionNumber?: number
  executorId?: string
  executorName?: string
  pollInterval?: number
}

interface ExecutionNode {
  id: string
  type: string
  text?: string | { value: string }
  properties?: Record<string, any>
  processed: boolean
  hasConnection: boolean
}

interface ExecutionEdge {
  id: string
  sourceNodeId: string
  targetNodeId: string
  sourceAnchorId?: string
  targetAnchorId?: string
}

interface FlowExecutionResult {
  success: boolean
  executedNodes: string[]
  executionPath: ExecutionPath[]
  error?: string
}

export function useFlowExecutor(options: FlowExecutorOptions) {
  const { lf, nodeDelay = 500, animationDuration = 300, executeMode = 'local', workflowId, versionNumber, executorId, executorName, pollInterval = 1000 } = options

  const isRunning = ref(false)
  const currentNodeId = ref<string | null>(null)
  const executionPath = ref<ExecutionPath[]>([])
  const currentTraceId = ref<string | null>(null)
  const currentExecuteMode = ref<ExecuteMode>(executeMode)
  const backendProgress = ref<BackendExecutionProgress | null>(null)
  const currentExecutionId = ref<string | null>(null)
  const pollTimerId = ref<number | null>(null)

  const batchUpdater = new BatchUpdater(lf)

  const flowAnimation = useFlowAnimation({
    lf,
    animationDuration
  })

  const logStore = useLogStore()
  const executionStore = useExecutionStore()
  const appStore = useAppStore()
  const { execution } = logStore

  const generateTraceId = (): string => {
    const timestamp = toMillis().toString(36)
    const randomPart = Math.random().toString(36).substring(2, 9)
    return `trace_${timestamp}_${randomPart}`
  }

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
      timestamp: toDate(),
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
      inputData,
      traceId: currentTraceId.value || undefined
    }

    const inputSize = typeof inputData === 'object' ? JSON.stringify(inputData).length : String(inputData).length

    const startTime = performance.now()

    let executionResult: NodeExecutionResult | null = null

    let nodeTimeout = nodeData.properties?.timeout || 30000

    if (nodeData.type === 'delay-node') {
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
        execution('ERROR', `节点 ${getNodeText(nodeData)} 执行错误 (尝试 ${attempt}): ${err}`, {
          nodeId: node.id,
          nodeType: nodeData.type,
          attempt,
          duration,
          traceId: currentTraceId.value || undefined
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

    if (nodeData.type === 'condition-node') {
      const result = executionResult as NodeExecutionResult | null
      if (result?.success && result.outputData) {
        const conditionResult = result.outputData.result
        execution('DEBUG', `条件判断节点 ${getNodeText(nodeData)}: 条件结果 = ${conditionResult}`, {
          nodeId: node.id,
          nodeType: nodeData.type,
          conditionResult,
          outputData: result.outputData,
          traceId: currentTraceId.value || undefined
        })

        edgesToExecute = nextEdges.filter(edge => {
          if (!edge.sourceAnchorId) return true

          const isTrueBranch = edge.sourceAnchorId.includes('_output_true')
          const isFalseBranch = edge.sourceAnchorId.includes('_output_false')

          if (conditionResult === true && isTrueBranch) {
            execution('DEBUG', `条件判断节点: 选择 true 分支 -> ${edge.targetNodeId}`, {
              nodeId: node.id,
              edgeId: edge.id,
              branch: 'true',
              traceId: currentTraceId.value || undefined
            })
            return true
          }
          if (conditionResult === false && isFalseBranch) {
            execution('DEBUG', `条件判断节点: 选择 false 分支 -> ${edge.targetNodeId}`, {
              nodeId: node.id,
              edgeId: edge.id,
              branch: 'false',
              traceId: currentTraceId.value || undefined
            })
            return true
          }
          return false
        })
      }
    }

    if (nodeData.type === 'switch-node') {
      const result = executionResult as NodeExecutionResult | null
      if (result?.success && result.outputData) {
        const matchedIndex = result.outputData.matchedIndex
        execution('DEBUG', `开关节点 ${getNodeText(nodeData)}: 匹配索引 = ${matchedIndex}`, {
          nodeId: node.id,
          nodeType: nodeData.type,
          matchedIndex,
          outputData: result.outputData,
          traceId: currentTraceId.value || undefined
        })

        edgesToExecute = nextEdges.filter(edge => {
          if (!edge.sourceAnchorId) return true

          if (matchedIndex === -1) {
            const isDefaultBranch = edge.sourceAnchorId.includes('_output_default')
            if (isDefaultBranch) {
              execution('DEBUG', `开关节点: 选择默认分支 -> ${edge.targetNodeId}`, {
                nodeId: node.id,
                edgeId: edge.id,
                branch: 'default',
                traceId: currentTraceId.value || undefined
              })
              return true
            }
            return false
          }

          const expectedAnchorId = `_output_${matchedIndex}`
          if (edge.sourceAnchorId.includes(expectedAnchorId)) {
            execution('DEBUG', `开关节点: 选择分支 ${matchedIndex} -> ${edge.targetNodeId}`, {
              nodeId: node.id,
              edgeId: edge.id,
              branch: matchedIndex,
              traceId: currentTraceId.value || undefined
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

  const clearPollTimer = () => {
    if (pollTimerId.value !== null) {
      clearTimeout(pollTimerId.value)
      pollTimerId.value = null
    }
  }

  const pollExecutionStatus = async (executionId: string): Promise<void> => {
    try {
      const response = await workflowExecutionApi.getById(executionId)
      const executionData = response.data

      const graphData = buildGraphData()
      const totalNodes = graphData?.nodeCount || 0

      backendProgress.value = {
        executionId: executionData.id,
        status: executionData.status,
        currentNodeId: undefined,
        completedNodes: 0,
        totalNodes,
        percentage: 0,
        startTime: executionData.startTime,
        endTime: executionData.endTime,
        errorMessage: executionData.errorMessage
      }

      execution('DEBUG', `后端执行状态轮询: ${executionData.status}`, {
        executionId,
        status: executionData.status,
        traceId: currentTraceId.value || undefined
      })

      if (executionData.status === 'completed') {
        backendProgress.value.percentage = 100
        execution('INFO', `后端执行完成`, {
          executionId,
          traceId: currentTraceId.value || undefined,
          executionStatus: 'completed'
        })
        isRunning.value = false
        executionStore.stopExecution()
        currentExecutionId.value = null
        return
      }

      if (executionData.status === 'failed' || executionData.status === 'cancelled') {
        execution('ERROR', `后端执行${executionData.status === 'failed' ? '失败' : '已取消'}: ${executionData.errorMessage || '未知错误'}`, {
          executionId,
          traceId: currentTraceId.value || undefined,
          executionStatus: 'error',
          error: executionData.errorMessage
        })
        isRunning.value = false
        executionStore.setError(executionData.errorMessage || `执行${executionData.status}`)
        currentExecutionId.value = null
        return
      }

      if (executionData.status === 'running' && isRunning.value) {
        pollTimerId.value = window.setTimeout(() => {
          pollExecutionStatus(executionId)
        }, pollInterval)
      }
    } catch (err) {
      execution('ERROR', `轮询执行状态失败: ${err}`, {
        executionId,
        traceId: currentTraceId.value || undefined,
        executionStatus: 'error',
        error: String(err)
      })
      if (isRunning.value) {
        pollTimerId.value = window.setTimeout(() => {
          pollExecutionStatus(executionId)
        }, pollInterval * 2)
      }
    }
  }

  const executeFlowBackend = async (): Promise<FlowExecutionResult> => {
    if (!workflowId || !versionNumber || !executorId || !executorName) {
      return {
        success: false,
        executedNodes: [],
        executionPath: [],
        error: '后端执行模式需要提供 workflowId、versionNumber、executorId 和 executorName'
      }
    }

    if (isRunning.value) {
      return {
        success: false,
        executedNodes: [],
        executionPath: [],
        error: '流程正在执行中'
      }
    }

    performanceMonitor.startOperation('flow:execute:backend')

    const traceId = options.traceId || generateTraceId()
    currentTraceId.value = traceId

    isRunning.value = true
    executionPath.value = []
    executionStore.startExecution()
    flowAnimation.clearAllAnimations()
    backendProgress.value = null

    execution('INFO', `后端执行开始 | traceId: ${traceId}`, {
      traceId,
      executionStatus: 'started',
      executeMode: 'backend',
      workflowId,
      versionNumber
    })

    try {
      const createResponse = await workflowExecutionApi.create({
        workflowId,
        versionNumber,
        executorId,
        executorName
      })

      const executionRecord = createResponse.data
      currentExecutionId.value = executionRecord.id

      backendProgress.value = {
        executionId: executionRecord.id,
        status: executionRecord.status,
        completedNodes: 0,
        totalNodes: 0,
        percentage: 0,
        startTime: executionRecord.startTime
      }

      execution('INFO', `已创建执行记录: ${executionRecord.id}`, {
        executionId: executionRecord.id,
        traceId,
        executionStatus: 'started'
      })

      const startResponse = await workflowExecutionApi.start(executionRecord.id)
      const startedExecution = startResponse.data

      backendProgress.value.status = startedExecution.status
      backendProgress.value.startTime = startedExecution.startTime

      execution('INFO', `后端执行已启动`, {
        executionId: executionRecord.id,
        traceId,
        executionStatus: 'started'
      })

      pollExecutionStatus(executionRecord.id)

      return {
        success: true,
        executedNodes: [],
        executionPath: [],
        error: undefined
      }
    } catch (error) {
      isRunning.value = false
      currentExecutionId.value = null
      performanceMonitor.endOperation('flow:execute:backend', { error: String(error) })
      execution('ERROR', `后端执行失败: ${error}`, {
        traceId,
        executionStatus: 'error',
        error: String(error)
      })
      return {
        success: false,
        executedNodes: [],
        executionPath: [],
        error: String(error)
      }
    }
  }

  const executeFlowLocal = async (): Promise<FlowExecutionResult> => {
    if (!lf.value || isRunning.value) {
      return {
        success: false,
        executedNodes: [],
        executionPath: [],
        error: isRunning.value ? '流程正在执行中' : 'LogicFlow实例未初始化'
      }
    }

    performanceMonitor.startOperation('flow:execute')

    const traceId = options.traceId || generateTraceId()
    currentTraceId.value = traceId

    isRunning.value = true
    executionPath.value = []
    executionStore.startExecution()
    flowAnimation.clearAllAnimations()

    execution('INFO', `流程执行开始 | traceId: ${traceId}`, {
      traceId,
      executionStatus: 'started'
    })

    const graphData = buildGraphData()
    if (!graphData) {
      isRunning.value = false
      currentTraceId.value = null
      performanceMonitor.endOperation('flow:execute', { error: '无法获取流程图数据' })
      execution('ERROR', '流程执行失败: 无法获取流程图数据', {
        traceId,
        executionStatus: 'error',
        error: '无法获取流程图数据'
      })
      return {
        success: false,
        executedNodes: [],
        executionPath: [],
        error: '无法获取流程图数据'
      }
    }

    const { nodeMap, edgeMap, edgeIdMap, edges, connectedNodeIds, nodeDependencies, nodeCount } = graphData
    executionStore.setNodeDependencies(nodeDependencies)

    const dynamicNodeDelay = getDynamicNodeDelay(nodeCount)

    const unconnectedNodes: string[] = []
    nodeMap.forEach((node, nodeId) => {
      if (!node.hasConnection) {
        unconnectedNodes.push(nodeId)
      }
    })

    const startNodes = getStartNodes(nodeMap, edges)

    if (startNodes.length === 0) {
      execution('WARNING', '未找到起始节点（没有入边的节点）', {
        traceId,
        executionStatus: 'error'
      })
    }

    const flowTask = async (): Promise<FlowExecutionResult> => {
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
      timeout: 600000,
      retries: 0,
      onError: err => {
        executionStore.setError(String(err))
        performanceMonitor.endOperation('flow:execute', { error: String(err) })
        performanceMonitor.logSummary()
        execution('ERROR', `流程执行错误: ${err}`, {
          traceId,
          executionStatus: 'error',
          error: String(err)
        })
      },
      onComplete: () => {
        isRunning.value = false
        currentNodeId.value = null
        executionStore.stopExecution()
        flowAnimation.clearAllAnimations()
        batchUpdater.clear()
        performanceMonitor.endOperation('flow:execute')
        performanceMonitor.logSummary()
        execution('INFO', `流程执行结束 | traceId: ${traceId}`, {
          traceId,
          executionStatus: 'completed',
          executedNodesCount: executionPath.value.filter(p => p.status === 'completed').length
        })
        currentTraceId.value = null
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

    performanceMonitor.startOperation('flow:execute:breakpoint')

    const traceId = options.traceId || generateTraceId()
    currentTraceId.value = traceId

    isRunning.value = true
    executionPath.value = [...breakpoint.executionPath]
    executionStore.startExecutionFromBreakpoint(breakpoint)
    flowAnimation.clearAllAnimations()

    execution('INFO', `流程从断点恢复执行 | traceId: ${traceId}`, {
      traceId,
      executionStatus: 'started',
      resumedFromBreakpoint: true,
      breakpointNodeId: breakpoint.nodeId
    })

    const graphData = buildGraphData()
    if (!graphData) {
      isRunning.value = false
      currentTraceId.value = null
      performanceMonitor.endOperation('flow:execute:breakpoint', { error: '无法获取流程图数据' })
      performanceMonitor.logSummary()
      execution('ERROR', '流程从断点恢复执行失败: 无法获取流程图数据', {
        traceId,
        executionStatus: 'error',
        error: '无法获取流程图数据'
      })
      return {
        success: false,
        executedNodes: [],
        executionPath: [],
        error: '无法获取流程图数据'
      }
    }

    const { nodeMap, edgeMap, edgeIdMap, edges, connectedNodeIds, nodeDependencies, nodeCount } = graphData
    executionStore.setNodeDependencies(nodeDependencies)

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
      timeout: 600000,
      retries: 0,
      onError: err => {
        executionStore.setError(String(err))
        performanceMonitor.endOperation('flow:execute:breakpoint', { error: String(err) })
        performanceMonitor.logSummary()
        execution('ERROR', `流程从断点恢复执行错误: ${err}`, {
          traceId,
          executionStatus: 'error',
          error: String(err)
        })
      },
      onComplete: () => {
        isRunning.value = false
        currentNodeId.value = null
        executionStore.stopExecution()
        flowAnimation.clearAllAnimations()
        batchUpdater.clear()
        performanceMonitor.endOperation('flow:execute:breakpoint')
        performanceMonitor.logSummary()
        execution('INFO', `流程从断点恢复执行结束 | traceId: ${traceId}`, {
          traceId,
          executionStatus: 'completed',
          executedNodesCount: executionPath.value.filter(p => p.status === 'completed').length
        })
        currentTraceId.value = null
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

  const stopExecution = async () => {
    clearPollTimer()

    if (currentExecuteMode.value === 'backend' && currentExecutionId.value) {
      try {
        await workflowExecutionApi.cancel(currentExecutionId.value)
        execution('INFO', '后端执行已取消', {
          executionId: currentExecutionId.value,
          traceId: currentTraceId.value || undefined,
          executionStatus: 'error'
        })
      } catch (err) {
        execution('ERROR', `取消后端执行失败: ${err}`, {
          executionId: currentExecutionId.value,
          traceId: currentTraceId.value || undefined,
          executionStatus: 'error',
          error: String(err)
        })
      }
    }

    isRunning.value = false
    currentNodeId.value = null
    executionStore.stopExecution()
    flowAnimation.clearAllAnimations()
    batchUpdater.clear()
    performanceMonitor.clear()
    execution('WARNING', '流程执行已停止', {
      traceId: currentTraceId.value || undefined,
      executionStatus: 'error'
    })
    currentTraceId.value = null
    currentExecutionId.value = null
    backendProgress.value = null
  }

  const pauseExecution = () => {
    if (!currentNodeId.value) {
      execution('WARNING', '没有正在执行的节点', {
        traceId: currentTraceId.value || undefined
      })
      return
    }

    isRunning.value = false
    executionStore.pauseExecution(currentNodeId.value)
    flowAnimation.clearAllAnimations()
    batchUpdater.clear()
    execution('INFO', `流程执行已暂停，断点设置在节点: ${currentNodeId.value}`, {
      traceId: currentTraceId.value || undefined,
      executionStatus: 'error',
      breakpointNodeId: currentNodeId.value
    })
  }

  const resetExecution = () => {
    executionPath.value = []
    currentNodeId.value = null
    executionStore.resetExecution()
    flowAnimation.clearAllAnimations()
    batchUpdater.clear()
    performanceMonitor.clear()
    clearPollTimer()
    backendProgress.value = null
    currentExecutionId.value = null
  }

  const setExecuteMode = (mode: ExecuteMode) => {
    currentExecuteMode.value = mode
  }

  const executeFlow = async (): Promise<FlowExecutionResult> => {
    if (currentExecuteMode.value === 'backend') {
      return executeFlowBackend()
    }
    return executeFlowLocal()
  }

  return {
    isRunning,
    currentNodeId,
    executionPath,
    currentTraceId,
    currentExecuteMode,
    backendProgress,
    currentExecutionId,
    executeFlow,
    executeFlowLocal,
    executeFlowBackend,
    executeFlowFromBreakpoint,
    stopExecution,
    pauseExecution,
    resetExecution,
    setExecuteMode,
    flowAnimation
  }
}

export type { LogicFlowInstance }
