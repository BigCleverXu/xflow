import { ref, type Ref, type ComputedRef, watch, computed, unref } from 'vue'
import { useFlowAnimation, type LogicFlowInstance } from './useFlowAnimation'
import { useLogStore } from '@/stores/log'
import { useExecutionStore, type ExecutionPath } from '@/stores/execution'
import { useAppStore } from '@/stores/app'
import { performanceMonitor } from '@/utils/performanceMonitor'
import { toMillis, toDate } from '@/utils/dateUtils'
import { workflowExecutionApi } from '@/api/workflow-execution'
import type { WorkflowExecution, ExecutionStatus, ExecutionProgressDto, NodeExecutionLogDto } from '@/types/api/index'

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
  animationDuration?: number
  traceId?: string
  workflowId?: string | Ref<string | undefined> | ComputedRef<string | undefined>
  versionNumber?: number | Ref<number | undefined> | ComputedRef<number | undefined>
  executorId?: string
  executorName?: string
  pollInterval?: number
}

interface FlowExecutionResult {
  success: boolean
  executedNodes: string[]
  executionPath: ExecutionPath[]
  error?: string
}

interface InputVariableWithValue {
  id: string
  name: string
  type: string
  value?: any
  required?: boolean
  children?: InputVariableWithValue[]
}

const MAX_EXECUTION_TIME = 5 * 60 * 1000
const MAX_POLL_COUNT = 300
const LONG_EXECUTION_WARNING_TIME = 30 * 1000
const MAX_CONSECUTIVE_ERRORS = 5

export function useFlowExecutor(options: FlowExecutorOptions) {
  const { lf, animationDuration = 300, workflowId, versionNumber, executorId, executorName, pollInterval = 1000 } = options

  const isRunning = ref(false)
  const currentNodeId = ref<string | null>(null)
  const executionPath = ref<ExecutionPath[]>([])
  const currentTraceId = ref<string | null>(null)
  const backendProgress = ref<ExecutionProgressDto | null>(null)
  const currentExecutionId = ref<string | null>(null)
  const pollTimerId = ref<number | null>(null)
  const executionLogs = ref<NodeExecutionLogDto[]>([])
  const executedNodeIds = ref<string[]>([])
  const previousNodeId = ref<string | null>(null)
  const executionStartTime = ref<number | null>(null)
  const pollCount = ref<number>(0)
  const hasShownLongExecutionWarning = ref<boolean>(false)
  const currentFlowingEdgeId = ref<string | null>(null)
  const consecutiveErrors = ref<number>(0)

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

  const getNodeText = (node: any): string => {
    if (!node) return ''
    const text = node.text
    return typeof text === 'string' ? text : text?.value || ''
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

  const clearPollTimer = () => {
    if (pollTimerId.value !== null) {
      clearTimeout(pollTimerId.value)
      pollTimerId.value = null
    }
  }

  const fetchExecutionLogs = async (executionId: string): Promise<void> => {
    try {
      const response = await workflowExecutionApi.getLogs(executionId, {
        limit: 100
      })
      executionLogs.value = response.data.items
    } catch (err) {
      execution('ERROR', `获取执行日志失败: ${err}`, {
        executionId,
        traceId: currentTraceId.value || undefined,
        error: String(err)
      })
    }
  }

  const handleExecutionTimeout = async (executionId: string, reason: string): Promise<void> => {
    execution('ERROR', `执行终止: ${reason}`, {
      executionId,
      traceId: currentTraceId.value || undefined,
      executionStatus: 'error',
      error: reason
    })

    clearPollTimer()

    if (currentExecutionId.value) {
      try {
        await workflowExecutionApi.cancel(currentExecutionId.value)
      } catch (err) {
        console.error('取消执行失败:', err)
      }
    }

    isRunning.value = false
    currentNodeId.value = null
    previousNodeId.value = null
    executedNodeIds.value = []
    executionStartTime.value = null
    pollCount.value = 0
    hasShownLongExecutionWarning.value = false
    executionStore.setError(reason)
    executionStore.stopExecution()
    flowAnimation.clearAllAnimations()
    currentFlowingEdgeId.value = null
    batchUpdater.clear()
    currentExecutionId.value = null
    backendProgress.value = null
  }

  const pollExecutionStatus = async (executionId: string): Promise<void> => {
    pollCount.value++

    if (executionStartTime.value === null) {
      executionStartTime.value = Date.now()
    }

    const elapsed = Date.now() - executionStartTime.value
    if (elapsed > MAX_EXECUTION_TIME) {
      await handleExecutionTimeout(executionId, `执行超时: 已执行 ${Math.floor(elapsed / 1000)} 秒`)
      return
    }

    if (pollCount.value > MAX_POLL_COUNT) {
      await handleExecutionTimeout(executionId, `轮询次数超限: 已轮询 ${pollCount.value} 次`)
      return
    }

    if (elapsed > LONG_EXECUTION_WARNING_TIME && !hasShownLongExecutionWarning.value) {
      hasShownLongExecutionWarning.value = true
      execution('WARNING', `执行时间较长，请耐心等待...`, {
        executionId,
        traceId: currentTraceId.value || undefined,
        elapsed: Math.floor(elapsed / 1000)
      })
    }

    try {
      const response = await workflowExecutionApi.getProgress(executionId)
      consecutiveErrors.value = 0
      const progressData = response.data

      backendProgress.value = progressData

      if (progressData.currentNodeId) {
        if (progressData.currentNodeId !== currentNodeId.value) {
          previousNodeId.value = currentNodeId.value
          currentNodeId.value = progressData.currentNodeId
          executionStore.setCurrentNode(progressData.currentNodeId)

          if (!executedNodeIds.value.includes(progressData.currentNodeId)) {
            executedNodeIds.value.push(progressData.currentNodeId)
          }

          if (lf.value && progressData.currentNodeId) {
            const graphData = lf.value.getGraphData() as any
            const nodes = graphData.nodes || []
            const currentNode = nodes.find((n: any) => n.id === progressData.currentNodeId)
            
            if (currentNode && currentNode.type === 'start-node') {
              // skip animation for start node
            } else if (currentFlowingEdgeId.value) {
              const edges = graphData.edges || []
              const currentEdge = edges.find((e: any) => e.id === currentFlowingEdgeId.value)
              
              if (currentEdge && currentEdge.targetNodeId === progressData.currentNodeId) {
                // animation already running for this edge, keep it
              } else {
                flowAnimation.stopFlowAnimation(currentFlowingEdgeId.value)
                currentFlowingEdgeId.value = null
                
                let sourceNodeId = previousNodeId.value
                
                if (!sourceNodeId && executedNodeIds.value.length > 0) {
                  sourceNodeId = executedNodeIds.value[executedNodeIds.value.length - 1]
                }
                
                if (!sourceNodeId) {
                  const incomingEdge = edges.find((e: any) => e.targetNodeId === progressData.currentNodeId)
                  if (incomingEdge) {
                    sourceNodeId = incomingEdge.sourceNodeId
                  }
                }
                
                if (sourceNodeId) {
                  const edgeId = flowAnimation.startFlowAnimationBetweenNodes(sourceNodeId, progressData.currentNodeId)
                  if (edgeId) {
                    currentFlowingEdgeId.value = edgeId
                    execution('DEBUG', `启动流动动画: ${sourceNodeId} -> ${progressData.currentNodeId}`, {
                      executionId,
                      edgeId,
                      sourceNode: sourceNodeId,
                      targetNode: progressData.currentNodeId,
                      traceId: currentTraceId.value || undefined
                    })
                  }
                }
              }
            } else {
              const edges = graphData.edges || []
              let sourceNodeId = previousNodeId.value
              
              if (!sourceNodeId && executedNodeIds.value.length > 0) {
                sourceNodeId = executedNodeIds.value[executedNodeIds.value.length - 1]
              }
              
              if (!sourceNodeId) {
                const incomingEdge = edges.find((e: any) => e.targetNodeId === progressData.currentNodeId)
                if (incomingEdge) {
                  sourceNodeId = incomingEdge.sourceNodeId
                }
              }
              
              if (sourceNodeId) {
                const edgeId = flowAnimation.startFlowAnimationBetweenNodes(sourceNodeId, progressData.currentNodeId)
                if (edgeId) {
                  currentFlowingEdgeId.value = edgeId
                  execution('DEBUG', `启动流动动画: ${sourceNodeId} -> ${progressData.currentNodeId}`, {
                    executionId,
                    edgeId,
                    sourceNode: sourceNodeId,
                    targetNode: progressData.currentNodeId,
                    traceId: currentTraceId.value || undefined
                  })
                }
              }
            }
          }
        }
      }

      execution('DEBUG', `后端执行进度: ${progressData.percentage}% (${progressData.completedNodes}/${progressData.totalNodes})`, {
        executionId,
        status: progressData.status,
        percentage: progressData.percentage,
        currentNodeId: progressData.currentNodeId,
        currentNodeText: progressData.currentNodeText,
        traceId: currentTraceId.value || undefined,
        pollCount: pollCount.value,
        elapsed: Math.floor(elapsed / 1000)
      })

      if (lf.value && progressData.currentNodeId) {
        const graphData = lf.value.getGraphData() as any
        const currentNode = graphData.nodes?.find((n: any) => n.id === progressData.currentNodeId)

        if (currentNode) {
          const currentStatus = currentNode.properties?._executionStatus
          const newStatus = progressData.status
          const currentText = typeof currentNode.text === 'string' ? currentNode.text : currentNode.text?.value || ''
          
          if (currentStatus !== newStatus || currentText !== progressData.currentNodeText) {
            batchUpdater.addUpdate(
              progressData.currentNodeId,
              {
                ...currentNode.properties,
                _executionStatus: newStatus
              },
              progressData.currentNodeText
            )
          }
        }
      }

      if (progressData.status === 'completed') {
        execution('INFO', `后端执行完成`, {
          executionId,
          traceId: currentTraceId.value || undefined,
          executionStatus: 'completed',
          completedNodes: progressData.completedNodes,
          totalNodes: progressData.totalNodes
        })

        await fetchExecutionLogs(executionId)

        if (currentFlowingEdgeId.value) {
          flowAnimation.stopFlowAnimation(currentFlowingEdgeId.value)
        }
        flowAnimation.clearAllAnimations()
        currentFlowingEdgeId.value = null
        isRunning.value = false
        executionStore.stopExecution()
        currentExecutionId.value = null
        currentNodeId.value = null
        previousNodeId.value = null
        executionStartTime.value = null
        pollCount.value = 0
        hasShownLongExecutionWarning.value = false
        return
      }

      if (progressData.status === 'failed' || progressData.status === 'cancelled') {
        execution('ERROR', `后端执行${progressData.status === 'failed' ? '失败' : '已取消'}: ${progressData.errorMessage || '未知错误'}`, {
          executionId,
          traceId: currentTraceId.value || undefined,
          executionStatus: 'error',
          error: progressData.errorMessage
        })

        await fetchExecutionLogs(executionId)

        if (currentFlowingEdgeId.value) {
          flowAnimation.stopFlowAnimation(currentFlowingEdgeId.value)
        }
        flowAnimation.clearAllAnimations()
        currentFlowingEdgeId.value = null
        isRunning.value = false
        executionStore.setError(progressData.errorMessage || `执行${progressData.status}`)
        currentExecutionId.value = null
        currentNodeId.value = null
        previousNodeId.value = null
        executionStartTime.value = null
        pollCount.value = 0
        hasShownLongExecutionWarning.value = false
        return
      }

      if (progressData.status === 'running' && isRunning.value) {
        pollTimerId.value = window.setTimeout(() => {
          pollExecutionStatus(executionId)
        }, pollInterval)
      }
    } catch (err) {
      consecutiveErrors.value++
      
      execution('ERROR', `轮询执行状态失败 (${consecutiveErrors.value}/${MAX_CONSECUTIVE_ERRORS}): ${err}`, {
        executionId,
        traceId: currentTraceId.value || undefined,
        executionStatus: 'error',
        error: String(err)
      })
      
      if (consecutiveErrors.value >= MAX_CONSECUTIVE_ERRORS) {
        await handleExecutionTimeout(executionId, `连续请求失败 ${MAX_CONSECUTIVE_ERRORS} 次`)
        return
      }
      
      if (isRunning.value) {
        const retryDelay = Math.min(pollInterval * Math.pow(2, consecutiveErrors.value - 1), 10000)
        pollTimerId.value = window.setTimeout(() => {
          pollExecutionStatus(executionId)
        }, retryDelay)
      }
    }
  }

  const executeFlow = async (inputVariables?: InputVariableWithValue[]): Promise<FlowExecutionResult> => {
    const currentWorkflowId = unref(workflowId)
    const currentVersionNumber = unref(versionNumber)

    if (!currentWorkflowId || !currentVersionNumber || !executorId || !executorName) {
      return {
        success: false,
        executedNodes: [],
        executionPath: [],
        error: '执行需要提供 workflowId、versionNumber、executorId 和 executorName'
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
    executionLogs.value = []
    executedNodeIds.value = []
    previousNodeId.value = null
    currentNodeId.value = null
    consecutiveErrors.value = 0
    executionStore.startExecution()
    flowAnimation.clearAllAnimations()
    currentFlowingEdgeId.value = null
    backendProgress.value = null

    if (lf.value) {
      const graphData = lf.value.getGraphData() as any
      const nodes = graphData.nodes || []
      const edges = graphData.edges || []
      
      const startNode = nodes.find((n: any) => n.type === 'start-node')
      if (startNode) {
        const outgoingEdge = edges.find((e: any) => e.sourceNodeId === startNode.id)
        if (outgoingEdge) {
          const edgeId = flowAnimation.startFlowAnimationBetweenNodes(startNode.id, outgoingEdge.targetNodeId)
          if (edgeId) {
            currentFlowingEdgeId.value = edgeId
            execution('DEBUG', `启动开始节点动画: ${startNode.id} -> ${outgoingEdge.targetNodeId}`, {
              traceId,
              edgeId,
              sourceNode: startNode.id,
              targetNode: outgoingEdge.targetNodeId
            })
          }
        }
      }
    }

    execution('INFO', `后端执行开始 | traceId: ${traceId}`, {
      traceId,
      executionStatus: 'started',
      executeMode: 'backend',
      workflowId: currentWorkflowId,
      versionNumber: currentVersionNumber
    })

    try {
      const variablesMap: Record<string, any> = {}
      if (inputVariables && inputVariables.length > 0) {
        const processVariables = (vars: InputVariableWithValue[]) => {
          for (const v of vars) {
            if (v.value !== undefined && v.value !== '') {
              variablesMap[v.name] = v.value
            }
            if (v.children && v.children.length > 0) {
              processVariables(v.children)
            }
          }
        }
        processVariables(inputVariables)
      }

      const createResponse = await workflowExecutionApi.create({
        workflowId: currentWorkflowId,
        versionNumber: currentVersionNumber,
        executorId,
        executorName,
        inputVariables: Object.keys(variablesMap).length > 0 ? variablesMap : undefined,
        skipPublishCheck: true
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

  const stopExecution = async () => {
    clearPollTimer()

    if (currentExecutionId.value) {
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
    previousNodeId.value = null
    executedNodeIds.value = []
    executionStartTime.value = null
    pollCount.value = 0
    hasShownLongExecutionWarning.value = false
    consecutiveErrors.value = 0
    executionStore.stopExecution()
    flowAnimation.clearAllAnimations()
    currentFlowingEdgeId.value = null
    batchUpdater.clear()
    performanceMonitor.clear()
    execution('WARNING', '流程执行已停止', {
      traceId: currentTraceId.value || undefined,
      executionStatus: 'error'
    })
    currentTraceId.value = null
    currentExecutionId.value = null
    backendProgress.value = null
    executionLogs.value = []
  }

  const resetExecution = () => {
    executionPath.value = []
    currentNodeId.value = null
    previousNodeId.value = null
    executedNodeIds.value = []
    executionStartTime.value = null
    pollCount.value = 0
    hasShownLongExecutionWarning.value = false
    consecutiveErrors.value = 0
    executionStore.resetExecution()
    flowAnimation.clearAllAnimations()
    currentFlowingEdgeId.value = null
    batchUpdater.clear()
    performanceMonitor.clear()
    clearPollTimer()
    backendProgress.value = null
    currentExecutionId.value = null
    executionLogs.value = []
  }

  return {
    isRunning,
    currentNodeId,
    previousNodeId,
    executedNodeIds,
    executionPath,
    currentTraceId,
    backendProgress,
    currentExecutionId,
    executionLogs,
    currentFlowingEdgeId,
    consecutiveErrors,
    executeFlow,
    stopExecution,
    resetExecution,
    flowAnimation,
    fetchExecutionLogs
  }
}

export type { LogicFlowInstance }
