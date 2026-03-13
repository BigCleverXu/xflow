import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useExecutionStore = defineStore('execution', () => {
  const isRunning = ref(false)
  const currentNodeId = ref<string | null>(null)
  const error = ref<string | null>(null)
  const lastExecutionTime = ref<number | null>(null)

  const hasError = computed(() => error.value !== null)

  const startExecution = () => {
    isRunning.value = true
    error.value = null
    lastExecutionTime.value = Date.now()
  }

  const stopExecution = () => {
    isRunning.value = false
    currentNodeId.value = null
  }

  const resetExecution = () => {
    isRunning.value = false
    currentNodeId.value = null
    error.value = null
  }

  const setCurrentNode = (nodeId: string | null) => {
    currentNodeId.value = nodeId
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
    error.value = null
    lastExecutionTime.value = null
  }

  return {
    isRunning,
    currentNodeId,
    error,
    lastExecutionTime,
    hasError,
    startExecution,
    stopExecution,
    resetExecution,
    setCurrentNode,
    setError,
    clearError,
    $reset,
  }
})
