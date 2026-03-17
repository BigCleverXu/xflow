import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useLoadingStore } from '@/stores/loading'

describe('useLoadingStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  describe('初始状态', () => {
    it('应该有初始 loadingCount 为 0', () => {
      const store = useLoadingStore()
      expect(store.loadingCount).toBe(0)
    })

    it('初始时 isLoading 应该为 false', () => {
      const store = useLoadingStore()
      expect(store.isLoading).toBe(false)
    })

    it('应该有空的 requestMap', () => {
      const store = useLoadingStore()
      expect(store.requestMap.size).toBe(0)
    })
  })

  describe('startLoading', () => {
    it('应该增加 loadingCount', () => {
      const store = useLoadingStore()
      store.startLoading()
      expect(store.loadingCount).toBe(1)
      expect(store.isLoading).toBe(true)
    })

    it('应该将 requestKey 添加到 requestMap', () => {
      const store = useLoadingStore()
      store.startLoading('test-request')
      expect(store.requestMap.has('test-request')).toBe(true)
      expect(store.requestMap.get('test-request')).toBe(true)
    })

    it('应该可以多次增加', () => {
      const store = useLoadingStore()
      store.startLoading()
      store.startLoading()
      store.startLoading()
      expect(store.loadingCount).toBe(3)
    })
  })

  describe('stopLoading', () => {
    it('应该减少 loadingCount', () => {
      const store = useLoadingStore()
      store.startLoading()
      store.stopLoading()
      expect(store.loadingCount).toBe(0)
      expect(store.isLoading).toBe(false)
    })

    it('应该从 requestMap 中移除 requestKey', () => {
      const store = useLoadingStore()
      store.startLoading('test-request')
      store.stopLoading('test-request')
      expect(store.requestMap.has('test-request')).toBe(false)
    })

    it('不应该低于 0', () => {
      const store = useLoadingStore()
      store.stopLoading()
      expect(store.loadingCount).toBe(0)
    })
  })

  describe('isRequestLoading', () => {
    it('对于活跃请求应该返回 true', () => {
      const store = useLoadingStore()
      store.startLoading('test-request')
      expect(store.isRequestLoading('test-request')).toBe(true)
    })

    it('对于非活跃请求应该返回 false', () => {
      const store = useLoadingStore()
      expect(store.isRequestLoading('non-existent')).toBe(false)
    })
  })

  describe('reset', () => {
    it('应该重置所有状态', () => {
      const store = useLoadingStore()
      store.startLoading('request-1')
      store.startLoading('request-2')
      store.startLoading('request-3')
      store.reset()
      expect(store.loadingCount).toBe(0)
      expect(store.isLoading).toBe(false)
      expect(store.requestMap.size).toBe(0)
    })
  })
})
