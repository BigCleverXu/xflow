import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useLoading } from '@/composables/useLoading'
import { useLoadingStore } from '@/stores/loading'

describe('useLoading', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  describe('计算属性', () => {
    it('初始时应该返回 isLoading 为 false', () => {
      const { isLoading } = useLoading()
      expect(isLoading.value).toBe(false)
    })

    it('初始时应该返回 loadingCount 为 0', () => {
      const { loadingCount } = useLoading()
      expect(loadingCount.value).toBe(0)
    })

    it('应该反映 store 的加载状态', () => {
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
    it('对于不存在的请求应该返回 false', () => {
      const { isRequestLoading } = useLoading()
      expect(isRequestLoading('non-existent')).toBe(false)
    })

    it('对于活跃请求应该返回 true', () => {
      const store = useLoadingStore()
      const { isRequestLoading } = useLoading()

      store.startLoading('test-request')
      expect(isRequestLoading('test-request')).toBe(true)
    })
  })

  describe('withLoading', () => {
    it('应该管理成功请求的加载状态', async () => {
      const { withLoading } = useLoading()

      const mockRequest = vi.fn().mockResolvedValue('result')
      const result = await withLoading('test-key', mockRequest)

      expect(result).toBe('result')
      expect(mockRequest).toHaveBeenCalled()
    })

    it('应该管理失败请求的加载状态', async () => {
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
