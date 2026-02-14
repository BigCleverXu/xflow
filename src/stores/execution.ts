import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface ExecutionPath {
  nodeId: string
  edgeId?: string
  timestamp: Date
  status: 'started' | 'completed' | 'error'
}

export const useExecutionStore = defineStore('execution', () => {
  const isRunning = ref(false)
  const currentNodeId = ref<string | null>(null)
  const executionPath = ref<ExecutionPath[]>([])
  const error = ref<string | null>(null)
  const lastExecutionTime = ref<number | null>(null)
  const outputCache = ref<Map<string, any>>(new Map())

  const hasError = computed(() => error.value !== null)
  const executedNodeCount = computed(() => 
    executionPath.value.filter(p => p.status === 'completed').length
  )
  const errorCount = computed(() => 
    executionPath.value.filter(p => p.status === 'error').length
  )
  const startedNodeCount = computed(() => 
    executionPath.value.filter(p => p.status === 'started').length
  )

  const getNodeOutput = (nodeId: string): any => {
    return outputCache.value.get(nodeId)
  }

  const hasNodeOutput = (nodeId: string): boolean => {
    return outputCache.value.has(nodeId)
  }

  const setNodeOutput = (nodeId: string, data: any) => {
    outputCache.value.set(nodeId, data)
  }

  const clearOutputCache = () => {
    outputCache.value.clear()
  }

  const startExecution = () => {
    isRunning.value = true
    error.value = null
    executionPath.value = []
    lastExecutionTime.value = Date.now()
    clearOutputCache()
  }

  const stopExecution = () => {
    isRunning.value = false
    currentNodeId.value = null
  }

  const resetExecution = () => {
    isRunning.value = false
    currentNodeId.value = null
    executionPath.value = []
    error.value = null
    clearOutputCache()
  }

  const setCurrentNode = (nodeId: string | null) => {
    currentNodeId.value = nodeId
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
      status
    })
  }

  const setError = (errorMessage: string) => {
    error.value = errorMessage
    isRunning.value = false
  }

  const clearError = () => {
    error.value = null
  }

  const $reset = () => {
    isRunning.value = false
    currentNodeId.value = null
    executionPath.value = []
    error.value = null
    lastExecutionTime.value = null
    clearOutputCache()
  }

  return {
    isRunning,
    currentNodeId,
    executionPath,
    error,
    lastExecutionTime,
    outputCache,
    hasError,
    executedNodeCount,
    errorCount,
    startedNodeCount,
    getNodeOutput,
    hasNodeOutput,
    setNodeOutput,
    clearOutputCache,
    startExecution,
    stopExecution,
    resetExecution,
    setCurrentNode,
    recordExecution,
    setError,
    clearError,
    $reset
  }
})
