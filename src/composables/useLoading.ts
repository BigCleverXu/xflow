import { computed } from 'vue'
import { useLoadingStore } from '@/stores/loading'

export function useLoading() {
  const loadingStore = useLoadingStore()

  const isLoading = computed(() => loadingStore.isLoading)
  const loadingCount = computed(() => loadingStore.loadingCount)

  function isRequestLoading(requestKey: string): boolean {
    return loadingStore.isRequestLoading(requestKey)
  }

  function withLoading<T>(
    requestKey: string,
    request: () => Promise<T>,
  ): Promise<T> {
    loadingStore.startLoading(requestKey)
    return request().finally(() => {
      loadingStore.stopLoading(requestKey)
    })
  }

  return {
    isLoading,
    loadingCount,
    isRequestLoading,
    withLoading,
  }
}
