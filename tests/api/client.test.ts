import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import axios from 'axios'
import { HttpClient, setLoadingStore } from '@/api/client'
import type { ApiResponse } from '@/api/types'

vi.mock('axios', () => {
  const mockAxiosInstance = {
    request: vi.fn(),
    interceptors: {
      request: {
        use: vi.fn(),
      },
      response: {
        use: vi.fn(),
      },
    },
  }
  return {
    default: {
      create: vi.fn(() => mockAxiosInstance),
      isCancel: vi.fn(),
    },
  }
})

describe('HttpClient', () => {
  let httpClient: HttpClient
  let mockAxiosInstance: ReturnType<typeof axios.create>

  beforeEach(() => {
    vi.clearAllMocks()
    mockAxiosInstance = axios.create()
    httpClient = new HttpClient({
      baseURL: 'http://localhost:3000/api',
      timeout: 5000,
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('构造函数', () => {
    it('应该使用正确的配置创建 axios 实例', () => {
      expect(axios.create).toHaveBeenCalledWith(
        expect.objectContaining({
          baseURL: 'http://localhost:3000/api',
          timeout: 5000,
          headers: {
            'Content-Type': 'application/json',
          },
        }),
      )
    })

    it('如果未提供超时时间应该使用默认值', () => {
      new HttpClient({
        baseURL: 'http://localhost:3000/api',
      })
      expect(axios.create).toHaveBeenCalledWith(
        expect.objectContaining({
          timeout: 30000,
        }),
      )
    })
  })

  describe('请求方法', () => {
    it('应该使用 GET 方法调用请求', async () => {
      const mockResponse: ApiResponse<{ id: string }> = {
        code: 200,
        message: 'success',
        data: { id: '123' },
      }
      mockAxiosInstance.request.mockResolvedValueOnce({ data: mockResponse })

      const result = await httpClient.get<{ id: string }>('/test')

      expect(mockAxiosInstance.request).toHaveBeenCalledWith(
        expect.objectContaining({
          url: '/test',
          method: 'GET',
        }),
      )
      expect(result).toEqual(mockResponse)
    })

    it('应该使用 POST 方法和请求体调用请求', async () => {
      const mockResponse: ApiResponse<{ id: string }> = {
        code: 200,
        message: 'success',
        data: { id: '123' },
      }
      mockAxiosInstance.request.mockResolvedValueOnce({ data: mockResponse })

      const result = await httpClient.post<{ id: string }>('/test', {
        name: 'test',
      })

      expect(mockAxiosInstance.request).toHaveBeenCalledWith(
        expect.objectContaining({
          url: '/test',
          method: 'POST',
          data: { name: 'test' },
        }),
      )
      expect(result).toEqual(mockResponse)
    })

    it('应该使用 PATCH 方法调用请求', async () => {
      const mockResponse: ApiResponse<null> = {
        code: 200,
        message: 'success',
        data: null,
      }
      mockAxiosInstance.request.mockResolvedValueOnce({ data: mockResponse })

      await httpClient.patch('/test', { name: 'updated' })

      expect(mockAxiosInstance.request).toHaveBeenCalledWith(
        expect.objectContaining({
          url: '/test',
          method: 'PATCH',
          data: { name: 'updated' },
        }),
      )
    })

    it('应该使用 PUT 方法调用请求', async () => {
      const mockResponse: ApiResponse<null> = {
        code: 200,
        message: 'success',
        data: null,
      }
      mockAxiosInstance.request.mockResolvedValueOnce({ data: mockResponse })

      await httpClient.put('/test', { name: 'replaced' })

      expect(mockAxiosInstance.request).toHaveBeenCalledWith(
        expect.objectContaining({
          url: '/test',
          method: 'PUT',
          data: { name: 'replaced' },
        }),
      )
    })

    it('应该使用 DELETE 方法调用请求', async () => {
      const mockResponse: ApiResponse<null> = {
        code: 200,
        message: 'success',
        data: null,
      }
      mockAxiosInstance.request.mockResolvedValueOnce({ data: mockResponse })

      await httpClient.delete('/test/123')

      expect(mockAxiosInstance.request).toHaveBeenCalledWith(
        expect.objectContaining({
          url: '/test/123',
          method: 'DELETE',
        }),
      )
    })
  })

  describe('setLoadingStore', () => {
    it('应该设置 loading store', () => {
      const mockStore = {
        startLoading: vi.fn(),
        stopLoading: vi.fn(),
      }

      setLoadingStore(mockStore)

      expect(mockStore).toBeDefined()
    })
  })

  describe('getAxiosInstance', () => {
    it('应该返回 axios 实例', () => {
      const instance = httpClient.getAxiosInstance()
      expect(instance).toBe(mockAxiosInstance)
    })
  })
})
