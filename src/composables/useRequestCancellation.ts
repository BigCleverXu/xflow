import { onScopeDispose, ref } from 'vue'
import { apiClient } from '@/api/client'

interface CancelOptions {
  cancelOnUnmount?: boolean
}

export function useRequestCancellation(options: CancelOptions = {}) {
  const { cancelOnUnmount = true } = options
  const requestKeys = ref<Set<string>>(new Set())

  function addRequest(key: string): void {
    requestKeys.value.add(key)
  }

  function removeRequest(key: string): void {
    requestKeys.value.delete(key)
  }

  function cancelRequest(key: string): void {
    apiClient.cancelRequest(key)
    requestKeys.value.delete(key)
  }

  function cancelAllRequests(): void {
    requestKeys.value.forEach((key) => {
      apiClient.cancelRequest(key)
    })
    requestKeys.value.clear()
  }

  function createRequestKey(identifier: string): string {
    return `${identifier}-${Date.now()}`
  }

  if (cancelOnUnmount) {
    onScopeDispose(() => {
      cancelAllRequests()
    })
  }

  return {
    requestKeys,
    addRequest,
    removeRequest,
    cancelRequest,
    cancelAllRequests,
    createRequestKey,
  }
}
