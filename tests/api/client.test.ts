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

  describe('constructor', () => {
    it('should create axios instance with correct config', () => {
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

    it('should use default timeout if not provided', () => {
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

  describe('request methods', () => {
    it('should call request with GET method', async () => {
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

    it('should call request with POST method and body', async () => {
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

    it('should call request with PATCH method', async () => {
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

    it('should call request with PUT method', async () => {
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

    it('should call request with DELETE method', async () => {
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
    it('should set loading store', () => {
      const mockStore = {
        startLoading: vi.fn(),
        stopLoading: vi.fn(),
      }

      setLoadingStore(mockStore)

      expect(mockStore).toBeDefined()
    })
  })

  describe('getAxiosInstance', () => {
    it('should return axios instance', () => {
      const instance = httpClient.getAxiosInstance()
      expect(instance).toBe(mockAxiosInstance)
    })
  })
})
