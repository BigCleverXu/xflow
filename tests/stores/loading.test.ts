import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useLoadingStore } from '@/stores/loading'

describe('useLoadingStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  describe('initial state', () => {
    it('should have initial loadingCount of 0', () => {
      const store = useLoadingStore()
      expect(store.loadingCount).toBe(0)
    })

    it('should have isLoading as false initially', () => {
      const store = useLoadingStore()
      expect(store.isLoading).toBe(false)
    })

    it('should have empty requestMap', () => {
      const store = useLoadingStore()
      expect(store.requestMap.size).toBe(0)
    })
  })

  describe('startLoading', () => {
    it('should increment loadingCount', () => {
      const store = useLoadingStore()
      store.startLoading()
      expect(store.loadingCount).toBe(1)
      expect(store.isLoading).toBe(true)
    })

    it('should add requestKey to requestMap', () => {
      const store = useLoadingStore()
      store.startLoading('test-request')
      expect(store.requestMap.has('test-request')).toBe(true)
      expect(store.requestMap.get('test-request')).toBe(true)
    })

    it('should increment multiple times', () => {
      const store = useLoadingStore()
      store.startLoading()
      store.startLoading()
      store.startLoading()
      expect(store.loadingCount).toBe(3)
    })
  })

  describe('stopLoading', () => {
    it('should decrement loadingCount', () => {
      const store = useLoadingStore()
      store.startLoading()
      store.stopLoading()
      expect(store.loadingCount).toBe(0)
      expect(store.isLoading).toBe(false)
    })

    it('should remove requestKey from requestMap', () => {
      const store = useLoadingStore()
      store.startLoading('test-request')
      store.stopLoading('test-request')
      expect(store.requestMap.has('test-request')).toBe(false)
    })

    it('should not go below 0', () => {
      const store = useLoadingStore()
      store.stopLoading()
      expect(store.loadingCount).toBe(0)
    })
  })

  describe('isRequestLoading', () => {
    it('should return true for active request', () => {
      const store = useLoadingStore()
      store.startLoading('test-request')
      expect(store.isRequestLoading('test-request')).toBe(true)
    })

    it('should return false for inactive request', () => {
      const store = useLoadingStore()
      expect(store.isRequestLoading('non-existent')).toBe(false)
    })
  })

  describe('reset', () => {
    it('should reset all state', () => {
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
