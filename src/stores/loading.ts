import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useLoadingStore = defineStore('loading', () => {
  const loadingCount = ref(0)
  const requestMap = ref<Map<string, boolean>>(new Map())

  const isLoading = computed(() => loadingCount.value > 0)

  function startLoading(requestKey?: string): void {
    loadingCount.value++
    if (requestKey) {
      requestMap.value.set(requestKey, true)
    }
  }

  function stopLoading(requestKey?: string): void {
    if (loadingCount.value > 0) {
      loadingCount.value--
    }
    if (requestKey) {
      requestMap.value.delete(requestKey)
    }
  }

  function isRequestLoading(requestKey: string): boolean {
    return requestMap.value.get(requestKey) ?? false
  }

  function reset(): void {
    loadingCount.value = 0
    requestMap.value.clear()
  }

  return {
    loadingCount,
    isLoading,
    requestMap,
    startLoading,
    stopLoading,
    isRequestLoading,
    reset,
  }
})
