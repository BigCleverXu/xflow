import { ref, type Ref } from 'vue'
import apiClient from '../api/client'
import type { ApiResponse } from '../api/types'
import { classifyError, showErrorToast, logError, withRetry, type AppError, type RetryConfig, type ErrorHandlerConfig } from '../utils/errorHandler'

interface UseApiOptions extends ErrorHandlerConfig {
  immediate?: boolean
}

interface UseApiReturn<T> {
  data: Ref<T | undefined>
  error: Ref<AppError | undefined>
  loading: Ref<boolean>
  execute: () => Promise<ApiResponse<T> | undefined>
  retry: () => Promise<ApiResponse<T> | undefined>
}

export function useApi<T>(requestFn: () => Promise<ApiResponse<T>>, options: UseApiOptions = {}): UseApiReturn<T> {
  const { immediate = false, showToast = true, logError: shouldLog = true, onError } = options

  const data = ref<T>() as Ref<T | undefined>
  const error = ref<AppError>() as Ref<AppError | undefined>
  const loading = ref(false)

  const execute = async (): Promise<ApiResponse<T> | undefined> => {
    loading.value = true
    error.value = undefined

    try {
      const response = await requestFn()
      data.value = response.data
      return response
    } catch (err) {
      const appError = classifyError(err)
      error.value = appError

      if (shouldLog) {
        logError(appError)
      }

      if (showToast) {
        showErrorToast(appError)
      }

      onError?.(appError)

      return undefined
    } finally {
      loading.value = false
    }
  }

  const retry = async (): Promise<ApiResponse<T> | undefined> => {
    return execute()
  }

  if (immediate) {
    execute()
  }

  return {
    data,
    error,
    loading,
    execute,
    retry
  }
}

interface UseApiWithRetryOptions extends UseApiOptions {
  retryConfig?: Partial<RetryConfig>
}

export function useApiWithRetry<T>(requestFn: () => Promise<ApiResponse<T>>, options: UseApiWithRetryOptions = {}): UseApiReturn<T> {
  const { retryConfig, showToast = true, logError: shouldLog = true, onError, immediate = false } = options

  const data = ref<T>() as Ref<T | undefined>
  const error = ref<AppError>() as Ref<AppError | undefined>
  const loading = ref(false)

  const execute = async (): Promise<ApiResponse<T> | undefined> => {
    loading.value = true
    error.value = undefined

    try {
      const response = await withRetry(requestFn, retryConfig)
      data.value = response.data
      return response
    } catch (err) {
      const appError = classifyError(err)
      error.value = appError

      if (shouldLog) {
        logError(appError)
      }

      if (showToast) {
        showErrorToast(appError)
      }

      onError?.(appError)

      return undefined
    } finally {
      loading.value = false
    }
  }

  const retry = async (): Promise<ApiResponse<T> | undefined> => {
    return execute()
  }

  if (immediate) {
    execute()
  }

  return {
    data,
    error,
    loading,
    execute,
    retry
  }
}

export function useApiRequest() {
  const loading = ref(false)
  const error = ref<AppError>() as Ref<AppError | undefined>

  const request = async <T>(requestFn: () => Promise<ApiResponse<T>>, options: ErrorHandlerConfig = {}): Promise<ApiResponse<T> | undefined> => {
    const { showToast = true, logError: shouldLog = true, onError } = options

    loading.value = true
    error.value = undefined

    try {
      const response = await requestFn()
      return response
    } catch (err) {
      const appError = classifyError(err)
      error.value = appError

      if (shouldLog) {
        logError(appError)
      }

      if (showToast) {
        showErrorToast(appError)
      }

      onError?.(appError)

      return undefined
    } finally {
      loading.value = false
    }
  }

  const requestWithRetry = async <T>(requestFn: () => Promise<ApiResponse<T>>, options: ErrorHandlerConfig & { retryConfig?: Partial<RetryConfig> } = {}): Promise<ApiResponse<T> | undefined> => {
    const { showToast = true, logError: shouldLog = true, onError, retryConfig } = options

    loading.value = true
    error.value = undefined

    try {
      const response = await withRetry(requestFn, retryConfig)
      return response
    } catch (err) {
      const appError = classifyError(err)
      error.value = appError

      if (shouldLog) {
        logError(appError)
      }

      if (showToast) {
        showErrorToast(appError)
      }

      onError?.(appError)

      return undefined
    } finally {
      loading.value = false
    }
  }

  return {
    loading,
    error,
    request,
    requestWithRetry
  }
}

export const apiHelpers = {
  get: <T>(url: string, options?: RequestInit) => apiClient.get<T>(url, options),
  post: <T>(url: string, body?: unknown, options?: RequestInit) => apiClient.post<T>(url, body, options),
  patch: <T>(url: string, body?: unknown, options?: RequestInit) => apiClient.patch<T>(url, body, options),
  delete: <T>(url: string, options?: RequestInit) => apiClient.delete<T>(url, options)
}

export async function safeApiCall<T>(requestFn: () => Promise<ApiResponse<T>>, options: ErrorHandlerConfig = {}): Promise<{ data?: T; error?: AppError; success: boolean }> {
  const { showToast = true, logError: shouldLog = true, onError } = options

  try {
    const response = await requestFn()
    return { data: response.data, success: true }
  } catch (err) {
    const appError = classifyError(err)

    if (shouldLog) {
      logError(appError)
    }

    if (showToast) {
      showErrorToast(appError)
    }

    onError?.(appError)

    return { error: appError, success: false }
  }
}

export async function safeApiCallWithRetry<T>(requestFn: () => Promise<ApiResponse<T>>, options: ErrorHandlerConfig & { retryConfig?: Partial<RetryConfig> } = {}): Promise<{ data?: T; error?: AppError; success: boolean }> {
  const { showToast = true, logError: shouldLog = true, onError, retryConfig } = options

  try {
    const response = await withRetry(requestFn, retryConfig)
    return { data: response.data, success: true }
  } catch (err) {
    const appError = classifyError(err)

    if (shouldLog) {
      logError(appError)
    }

    if (showToast) {
      showErrorToast(appError)
    }

    onError?.(appError)

    return { error: appError, success: false }
  }
}
