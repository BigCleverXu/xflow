import { ref, type Ref, watch, computed } from 'vue'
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
  workflowId?: string
  versionNumber?: number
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

  const pollExecutionStatus = async (executionId: string): Promise<void> => {
    try {
      const response = await workflowExecutionApi.getProgress(executionId)
      const progressData = response.data

      backendProgress.value = progressData

      if (progressData.currentNodeId) {
        currentNodeId.value = progressData.currentNodeId
        executionStore.setCurrentNode(progressData.currentNodeId)
      }

      execution('DEBUG', `后端执行进度: ${progressData.percentage}% (${progressData.completedNodes}/${progressData.totalNodes})`, {
        executionId,
        status: progressData.status,
        percentage: progressData.percentage,
        currentNodeId: progressData.currentNodeId,
        currentNodeText: progressData.currentNodeText,
        traceId: currentTraceId.value || undefined
      })

      if (lf.value && progressData.currentNodeId) {
        const graphData = lf.value.getGraphData() as any
        const currentNode = graphData.nodes?.find((n: any) => n.id === progressData.currentNodeId)

        if (currentNode) {
          batchUpdater.addUpdate(
            progressData.currentNodeId,
            {
              ...currentNode.properties,
              _executionStatus: progressData.status
            },
            progressData.currentNodeText
          )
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

        isRunning.value = false
        executionStore.stopExecution()
        currentExecutionId.value = null
        currentNodeId.value = null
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

        isRunning.value = false
        executionStore.setError(progressData.errorMessage || `执行${progressData.status}`)
        currentExecutionId.value = null
        currentNodeId.value = null
        return
      }

      if (progressData.status === 'running' && isRunning.value) {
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

  const executeFlow = async (): Promise<FlowExecutionResult> => {
    if (!workflowId || !versionNumber || !executorId || !executorName) {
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
    executionLogs.value = []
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
    executionLogs.value = []
  }

  return {
    isRunning,
    currentNodeId,
    executionPath,
    currentTraceId,
    backendProgress,
    currentExecutionId,
    executionLogs,
    executeFlow,
    stopExecution,
    resetExecution,
    flowAnimation,
    fetchExecutionLogs
  }
}

export type { LogicFlowInstance }
