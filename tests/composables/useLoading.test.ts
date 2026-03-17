import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useLoading } from '@/composables/useLoading'
import { useLoadingStore } from '@/stores/loading'

describe('useLoading', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  describe('computed properties', () => {
    it('should return isLoading as false initially', () => {
      const { isLoading } = useLoading()
      expect(isLoading.value).toBe(false)
    })

    it('should return loadingCount as 0 initially', () => {
      const { loadingCount } = useLoading()
      expect(loadingCount.value).toBe(0)
    })

    it('should reflect store loading state', () => {
      const store = useLoadingStore()
      const { isLoading, loadingCount } = useLoading()

      store.startLoading()
      expect(isLoading.value).toBe(true)
      expect(loadingCount.value).toBe(1)

      store.startLoading()
      expect(loadingCount.value).toBe(2)
    })
  })

  describe('isRequestLoading', () => {
    it('should return false for non-existent request', () => {
      const { isRequestLoading } = useLoading()
      expect(isRequestLoading('non-existent')).toBe(false)
    })

    it('should return true for active request', () => {
      const store = useLoadingStore()
      const { isRequestLoading } = useLoading()

      store.startLoading('test-request')
      expect(isRequestLoading('test-request')).toBe(true)
    })
  })

  describe('withLoading', () => {
    it('should manage loading state for successful request', async () => {
      const { withLoading } = useLoading()

      const mockRequest = vi.fn().mockResolvedValue('result')
      const result = await withLoading('test-key', mockRequest)

      expect(result).toBe('result')
      expect(mockRequest).toHaveBeenCalled()
    })

    it('should manage loading state for failed request', async () => {
      const store = useLoadingStore()
      const { withLoading } = useLoading()

      const mockRequest = vi.fn().mockRejectedValue(new Error('test error'))

      await expect(withLoading('test-key', mockRequest)).rejects.toThrow(
        'test error',
      )
      expect(store.isRequestLoading('test-key')).toBe(false)
    })
  })
})
