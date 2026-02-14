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

  const startExecution = () => {
    isRunning.value = true
    error.value = null
    executionPath.value = []
    lastExecutionTime.value = Date.now()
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
  }

  return {
    isRunning,
    currentNodeId,
    executionPath,
    error,
    lastExecutionTime,
    hasError,
    executedNodeCount,
    errorCount,
    startedNodeCount,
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
