import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosError,
  InternalAxiosRequestConfig,
  AxiosResponse,
} from 'axios'
import type { ApiResponse } from './types'
import { ApiError } from './types'
import {
  showErrorToast,
  classifyError,
  type AppError,
} from '@/utils/errorHandler'

interface HttpClientConfig {
  baseURL: string
  headers?: Record<string, string>
  timeout?: number
}

interface RequestConfig extends AxiosRequestConfig {
  skipErrorToast?: boolean
  skipLoading?: boolean
  requestKey?: string
}

interface LoadingStore {
  startLoading: (key?: string) => void
  stopLoading: (key?: string) => void
}

let loadingStore: LoadingStore | null = null

export function setLoadingStore(store: LoadingStore): void {
  loadingStore = store
}

class HttpClient {
  private instance: AxiosInstance
  private pendingRequests: Map<string, AbortController> = new Map()

  constructor(config: HttpClientConfig) {
    this.instance = axios.create({
      baseURL: config.baseURL,
      timeout: config.timeout || 30000,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
      transformResponse: [
        (data) => {
          if (typeof data === 'string') {
            try {
              return JSON.parse(data)
            } catch {
              return data
            }
          }
          return data
        },
      ],
    })

    this.setupRequestInterceptor()
    this.setupResponseInterceptor()
  }

  private generateRequestKey(config: InternalAxiosRequestConfig): string {
    const method = config.method?.toUpperCase() || 'GET'
    const url = config.url || ''
    const data = config.data ? JSON.stringify(config.data) : ''
    return `${method}:${url}:${data}`
  }

  private setupRequestInterceptor(): void {
    this.instance.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token')
        config.headers = config.headers || {}

        config.headers['Cache-Control'] = 'no-cache'

        if (token) {
          config.headers['Authorization'] = `Bearer ${token}`
        }

        const requestKey = this.generateRequestKey(config)
        const customConfig = config as RequestConfig & {
          requestKey?: string
          skipLoading?: boolean
        }

        if (customConfig.requestKey) {
          this.cancelRequest(customConfig.requestKey)
        }

        const controller = new AbortController()
        config.signal = controller.signal
        this.pendingRequests.set(requestKey, controller)

        if (!customConfig.skipLoading && loadingStore) {
          loadingStore.startLoading(requestKey)
        }

        return config
      },
      (error) => {
        return Promise.reject(error)
      },
    )
  }

  private setupResponseInterceptor(): void {
    this.instance.interceptors.response.use(
      (response: AxiosResponse<ApiResponse<unknown>>) => {
        const requestKey = this.generateRequestKey(
          response.config as InternalAxiosRequestConfig,
        )
        this.pendingRequests.delete(requestKey)

        const customConfig = response.config as RequestConfig & {
          skipLoading?: boolean
        }
        if (!customConfig.skipLoading && loadingStore) {
          loadingStore.stopLoading(requestKey)
        }

        return response
      },
      (error: AxiosError<ApiResponse<unknown>>) => {
        let requestKey = ''
        if (error.config) {
          requestKey = this.generateRequestKey(
            error.config as InternalAxiosRequestConfig,
          )
          this.pendingRequests.delete(requestKey)
        }

        const customConfig = error.config as RequestConfig & {
          skipLoading?: boolean
          skipErrorToast?: boolean
        }
        if (!customConfig?.skipLoading && loadingStore && requestKey) {
          loadingStore.stopLoading(requestKey)
        }

        let appError: AppError

        if (axios.isCancel(error)) {
          appError = classifyError(new ApiError(499, 'Request cancelled'))
        } else if (
          error.code === 'ECONNABORTED' ||
          error.message?.includes('timeout')
        ) {
          appError = classifyError(new ApiError(408, 'Request timeout'))
        } else if (!error.response) {
          appError = classifyError(new ApiError(0, 'Network error'))
        } else {
          const { response } = error
          const errorData = response.data as ApiResponse<unknown> | undefined
          appError = classifyError(
            new ApiError(
              errorData?.code || response.status,
              errorData?.message || response.statusText,
              errorData?.data as never,
            ),
          )
        }

        if (!customConfig?.skipErrorToast) {
          showErrorToast(appError)
        }

        return Promise.reject(appError)
      },
    )
  }

  cancelRequest(requestKey: string): void {
    const controller = this.pendingRequests.get(requestKey)
    if (controller) {
      controller.abort()
      this.pendingRequests.delete(requestKey)
    }
  }

  cancelAllRequests(): void {
    this.pendingRequests.forEach((controller) => {
      controller.abort()
    })
    this.pendingRequests.clear()
  }

  async request<T>(
    url: string,
    options: RequestConfig = {},
  ): Promise<ApiResponse<T>> {
    const response = await this.instance.request<ApiResponse<T>>({
      url,
      ...options,
    })
    return response.data
  }

  async get<T>(
    url: string,
    options: RequestConfig = {},
  ): Promise<ApiResponse<T>> {
    return this.request<T>(url, { ...options, method: 'GET' })
  }

  async post<T>(
    url: string,
    body?: unknown,
    options: RequestConfig = {},
  ): Promise<ApiResponse<T>> {
    return this.request<T>(url, { ...options, method: 'POST', data: body })
  }

  async patch<T>(
    url: string,
    body?: unknown,
    options: RequestConfig = {},
  ): Promise<ApiResponse<T>> {
    return this.request<T>(url, { ...options, method: 'PATCH', data: body })
  }

  async put<T>(
    url: string,
    body?: unknown,
    options: RequestConfig = {},
  ): Promise<ApiResponse<T>> {
    return this.request<T>(url, { ...options, method: 'PUT', data: body })
  }

  async delete<T>(
    url: string,
    options: RequestConfig = {},
  ): Promise<ApiResponse<T>> {
    return this.request<T>(url, { ...options, method: 'DELETE' })
  }

  getAxiosInstance(): AxiosInstance {
    return this.instance
  }
}

const apiClient = new HttpClient({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

export { HttpClient, apiClient, type RequestConfig }
export default apiClient
