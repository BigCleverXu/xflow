import type { ApiResponse } from './types'
import { ApiError } from './types'

type RequestInterceptor = (
  config: RequestInit,
) => RequestInit | Promise<RequestInit>
type ResponseInterceptor<T = unknown> = (response: Response) => T | Promise<T>

interface HttpClientConfig {
  baseURL: string
  headers?: Record<string, string>
  timeout?: number
  requestInterceptors?: RequestInterceptor[]
  responseInterceptors?: ResponseInterceptor[]
}

class HttpClient {
  private baseURL: string
  private headers: Record<string, string>
  private timeout: number
  private requestInterceptors: RequestInterceptor[]
  private responseInterceptors: ResponseInterceptor[]

  constructor(config: HttpClientConfig) {
    this.baseURL = config.baseURL
    this.headers = config.headers || {}
    this.timeout = config.timeout || 30000
    this.requestInterceptors = config.requestInterceptors || []
    this.responseInterceptors = config.responseInterceptors || []
  }

  private async applyRequestInterceptors(
    config: RequestInit,
  ): Promise<RequestInit> {
    let processedConfig = config
    for (const interceptor of this.requestInterceptors) {
      processedConfig = await interceptor(processedConfig)
    }
    return processedConfig
  }

  private async applyResponseInterceptors(
    response: Response,
  ): Promise<Response> {
    let processedResponse = response
    for (const interceptor of this.responseInterceptors) {
      processedResponse = (await interceptor(processedResponse)) as Response
    }
    return processedResponse
  }

  private async parseResponse<T>(response: Response): Promise<ApiResponse<T>> {
    if (!response.ok) {
      let errorData: ApiResponse<unknown>
      try {
        errorData = await response.json()
      } catch {
        throw new ApiError(response.status, response.statusText)
      }
      throw new ApiError(
        errorData.code || response.status,
        errorData.message || response.statusText,
        errorData.data as never,
      )
    }

    const data = await response.json()
    return data as ApiResponse<T>
  }

  async request<T>(
    url: string,
    options: RequestInit = {},
  ): Promise<ApiResponse<T>> {
    const fullUrl = url.startsWith('http') ? url : `${this.baseURL}${url}`

    let config: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...this.headers,
        ...(options.headers as Record<string, string>),
      },
    }

    config = await this.applyRequestInterceptors(config)

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), this.timeout)

    config.signal = controller.signal

    try {
      const response = await fetch(fullUrl, config)
      clearTimeout(timeoutId)
      await this.applyResponseInterceptors(response)
      return this.parseResponse<T>(response)
    } catch (error) {
      clearTimeout(timeoutId)
      if (error instanceof Error && error.name === 'AbortError') {
        throw new ApiError(408, 'Request timeout')
      }
      throw error
    }
  }

  async get<T>(
    url: string,
    options: RequestInit = {},
  ): Promise<ApiResponse<T>> {
    return this.request<T>(url, { ...options, method: 'GET' })
  }

  async post<T>(
    url: string,
    body?: unknown,
    options: RequestInit = {},
  ): Promise<ApiResponse<T>> {
    return this.request<T>(url, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    })
  }

  async patch<T>(
    url: string,
    body?: unknown,
    options: RequestInit = {},
  ): Promise<ApiResponse<T>> {
    return this.request<T>(url, {
      ...options,
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
    })
  }

  async delete<T>(
    url: string,
    options: RequestInit = {},
  ): Promise<ApiResponse<T>> {
    return this.request<T>(url, { ...options, method: 'DELETE' })
  }

  addRequestInterceptor(interceptor: RequestInterceptor): void {
    this.requestInterceptors.push(interceptor)
  }

  addResponseInterceptor(interceptor: ResponseInterceptor): void {
    this.responseInterceptors.push(interceptor)
  }
}

const apiClient = new HttpClient({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.addRequestInterceptor((config) => {
  const token = localStorage.getItem('token')
  config.headers = {
    ...config.headers,
    'Cache-Control': 'no-cache',
  }
  if (token) {
    config.headers = {
      ...config.headers,
      Authorization: `Bearer ${token}`,
    }
  }
  return config
})

export { HttpClient, apiClient }
export default apiClient
