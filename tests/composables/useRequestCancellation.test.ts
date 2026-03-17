import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useRequestCancellation } from '@/composables/useRequestCancellation'
import * as apiClient from '@/api/client'

vi.mock('@/api/client', () => ({
  apiClient: {
    cancelRequest: vi.fn(),
  },
}))

describe('useRequestCancellation', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('requestKeys management', () => {
    it('should add request key', () => {
      const { requestKeys, addRequest } = useRequestCancellation({
        cancelOnUnmount: false,
      })
      addRequest('test-key')
      expect(requestKeys.value.has('test-key')).toBe(true)
    })

    it('should remove request key', () => {
      const { requestKeys, addRequest, removeRequest } = useRequestCancellation(
        { cancelOnUnmount: false },
      )
      addRequest('test-key')
      removeRequest('test-key')
      expect(requestKeys.value.has('test-key')).toBe(false)
    })
  })

  describe('cancelRequest', () => {
    it('should call apiClient.cancelRequest and remove key', () => {
      const { requestKeys, addRequest, cancelRequest } = useRequestCancellation(
        { cancelOnUnmount: false },
      )
      addRequest('test-key')
      cancelRequest('test-key')

      expect(apiClient.apiClient.cancelRequest).toHaveBeenCalledWith('test-key')
      expect(requestKeys.value.has('test-key')).toBe(false)
    })
  })

  describe('cancelAllRequests', () => {
    it('should cancel all tracked requests', () => {
      const { requestKeys, addRequest, cancelAllRequests } =
        useRequestCancellation({ cancelOnUnmount: false })
      addRequest('key-1')
      addRequest('key-2')
      addRequest('key-3')
      cancelAllRequests()

      expect(apiClient.apiClient.cancelRequest).toHaveBeenCalledTimes(3)
      expect(requestKeys.value.size).toBe(0)
    })
  })

  describe('createRequestKey', () => {
    it('should create request key with correct format', () => {
      const { createRequestKey } = useRequestCancellation({
        cancelOnUnmount: false,
      })
      const key = createRequestKey('test')

      expect(key).toMatch(/^test-\d+$/)
    })

    it('should create different keys for different identifiers', () => {
      const { createRequestKey } = useRequestCancellation({
        cancelOnUnmount: false,
      })
      const key1 = createRequestKey('test1')
      const key2 = createRequestKey('test2')

      expect(key1).not.toBe(key2)
      expect(key1).toMatch(/^test1-\d+$/)
      expect(key2).toMatch(/^test2-\d+$/)
    })
  })
})
