import { defineStore } from 'pinia'
import { ref, shallowRef, computed } from 'vue'
import type {
  ExecutionPath as StoreExecutionPath,
  ExecutionBreakpoint as StoreExecutionBreakpoint,
} from '@/types/model/execution'
import { toDate, toMillis, toTimestamp17 } from '@/utils/dateUtils'

export type ExecutionPath = StoreExecutionPath
export type ExecutionBreakpoint = StoreExecutionBreakpoint

export const useExecutionStore = defineStore('execution', () => {
  const isRunning = ref(false)
  const currentNodeId = ref<string | null>(null)
  const executionPath = shallowRef<ExecutionPath[]>([])
  const error = ref<string | null>(null)
  const lastExecutionTime = ref<number | null>(null)
  const outputCache = shallowRef<Map<string, any>>(new Map())
  const breakpoint = shallowRef<ExecutionBreakpoint | null>(null)
  const nodeDependencies = shallowRef<Map<string, string[]>>(new Map())

  const hasError = computed(() => error.value !== null)
  const executedNodeCount = computed(
    () => executionPath.value.filter((p) => p.status === 'completed').length,
  )
  const errorCount = computed(
    () => executionPath.value.filter((p) => p.status === 'error').length,
  )
  const startedNodeCount = computed(
    () => executionPath.value.filter((p) => p.status === 'started').length,
  )
  const hasBreakpoint = computed(() => breakpoint.value !== null)

  const getNodeOutput = (nodeId: string): any => {
    return outputCache.value.get(nodeId)
  }

  const hasNodeOutput = (nodeId: string): boolean => {
    return outputCache.value.has(nodeId)
  }

  const setNodeOutput = (nodeId: string, data: any) => {
    const newCache = new Map(outputCache.value)
    newCache.set(nodeId, data)
    outputCache.value = newCache
  }

  const clearOutputCache = () => {
    outputCache.value = new Map()
  }

  const startExecution = () => {
    isRunning.value = true
    error.value = null
    executionPath.value = []
    lastExecutionTime.value = toMillis()
    clearOutputCache()
  }

  const startExecutionFromBreakpoint = (
    breakpointData: ExecutionBreakpoint,
  ) => {
    isRunning.value = true
    error.value = null
    executionPath.value = [...breakpointData.executionPath]
    lastExecutionTime.value = toMillis()
    outputCache.value = new Map(breakpointData.outputCache)
    breakpoint.value = null
  }

  const stopExecution = () => {
    isRunning.value = false
    currentNodeId.value = null
  }

  const pauseExecution = (nodeId: string) => {
    isRunning.value = false
    currentNodeId.value = null

    breakpoint.value = {
      nodeId,
      executionPath: [...executionPath.value],
      outputCache: new Map(outputCache.value),
      timestamp: toDate(),
    }
  }

  const resetExecution = () => {
    isRunning.value = false
    currentNodeId.value = null
    executionPath.value = []
    error.value = null
    clearOutputCache()
    breakpoint.value = null
    nodeDependencies.value = new Map()
  }

  const setCurrentNode = (nodeId: string | null) => {
    currentNodeId.value = nodeId
  }

  const recordExecution = (
    nodeId: string,
    status: 'started' | 'completed' | 'error',
    edgeId?: string,
  ) => {
    executionPath.value = [
      ...executionPath.value,
      {
        nodeId,
        edgeId,
        timestamp: toTimestamp17(),
        status,
      },
    ]
  }

  const setError = (errorMessage: string) => {
    error.value = errorMessage
    isRunning.value = false
  }

  const clearError = () => {
    error.value = null
  }

  const setNodeDependencies = (dependencies: Map<string, string[]>) => {
    nodeDependencies.value = dependencies
  }

  const getNodeDependencies = (nodeId: string): string[] => {
    return nodeDependencies.value.get(nodeId) || []
  }

  const getBreakpoint = (): ExecutionBreakpoint | null => {
    return breakpoint.value
  }

  const clearBreakpoint = () => {
    breakpoint.value = null
  }

  const $reset = () => {
    isRunning.value = false
    currentNodeId.value = null
    executionPath.value = []
    error.value = null
    lastExecutionTime.value = null
    clearOutputCache()
    breakpoint.value = null
    nodeDependencies.value = new Map()
  }

  return {
    isRunning,
    currentNodeId,
    executionPath,
    error,
    lastExecutionTime,
    outputCache,
    breakpoint,
    nodeDependencies,
    hasError,
    executedNodeCount,
    errorCount,
    startedNodeCount,
    hasBreakpoint,
    getNodeOutput,
    hasNodeOutput,
    setNodeOutput,
    clearOutputCache,
    startExecution,
    startExecutionFromBreakpoint,
    stopExecution,
    pauseExecution,
    resetExecution,
    setCurrentNode,
    recordExecution,
    setError,
    clearError,
    setNodeDependencies,
    getNodeDependencies,
    getBreakpoint,
    clearBreakpoint,
    $reset,
  }
})
