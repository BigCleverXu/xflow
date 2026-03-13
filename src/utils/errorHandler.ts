import { toast } from 'vue-sonner'

export enum ErrorType {
  NETWORK_ERROR = 'NETWORK_ERROR',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
  BUSINESS_ERROR = 'BUSINESS_ERROR',
  PARSE_ERROR = 'PARSE_ERROR',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

export enum ErrorSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export interface AppError extends Error {
  type: ErrorType
  code?: number
  severity: ErrorSeverity
  details?: Record<string, unknown>
  retryable: boolean
  timestamp: number
}

export interface RetryConfig {
  maxRetries: number
  initialDelay: number
  maxDelay: number
  backoffFactor: number
  retryableErrors: ErrorType[]
}

export interface ErrorHandlerConfig {
  showToast?: boolean
  logError?: boolean
  retryConfig?: Partial<RetryConfig>
  onError?: (error: AppError) => void
}

const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxRetries: 3,
  initialDelay: 1000,
  maxDelay: 30000,
  backoffFactor: 2,
  retryableErrors: [ErrorType.NETWORK_ERROR, ErrorType.TIMEOUT_ERROR],
}

const ERROR_MESSAGES: Record<ErrorType, string> = {
  [ErrorType.NETWORK_ERROR]: '网络连接失败，请检查网络设置',
  [ErrorType.TIMEOUT_ERROR]: '请求超时，请稍后重试',
  [ErrorType.BUSINESS_ERROR]: '业务处理失败',
  [ErrorType.PARSE_ERROR]: '数据解析错误',
  [ErrorType.UNKNOWN_ERROR]: '未知错误',
}

const HTTP_STATUS_MESSAGES: Record<number, string> = {
  400: '请求参数错误',
  401: '未授权，请重新登录',
  403: '没有权限访问',
  404: '请求的资源不存在',
  408: '请求超时',
  409: '资源冲突',
  422: '参数验证失败',
  429: '请求过于频繁，请稍后重试',
  500: '服务器内部错误',
  502: '网关错误',
  503: '服务暂时不可用',
  504: '网关超时',
}

interface ApiErrorLike {
  name: string
  message: string
  code?: number
  details?: Array<{ field?: string; message: string }>
}

function isApiError(error: unknown): error is ApiErrorLike {
  return (
    error instanceof Error &&
    'name' in error &&
    (error as ApiErrorLike).name === 'ApiError'
  )
}

export function classifyError(error: unknown): AppError {
  const timestamp = Date.now()

  if (isApiError(error)) {
    const type = classifyApiError(error.code)
    const severity = getErrorSeverity(error.code)
    const retryable = isRetryableError(type, error.code)

    const appError: AppError = Object.assign(new Error(error.message), {
      type,
      code: error.code,
      severity,
      details: error.details ? { apiDetails: error.details } : undefined,
      retryable,
      timestamp,
      name: 'AppError',
    })

    return appError
  }

  if (error instanceof TypeError && error.message.includes('fetch')) {
    return Object.assign(new Error(ERROR_MESSAGES[ErrorType.NETWORK_ERROR]), {
      type: ErrorType.NETWORK_ERROR,
      severity: ErrorSeverity.HIGH,
      retryable: true,
      timestamp,
      name: 'AppError',
    })
  }

  if (error instanceof Error) {
    if (error.message.includes('timeout') || error.message.includes('超时')) {
      return Object.assign(new Error(ERROR_MESSAGES[ErrorType.TIMEOUT_ERROR]), {
        type: ErrorType.TIMEOUT_ERROR,
        severity: ErrorSeverity.MEDIUM,
        retryable: true,
        timestamp,
        name: 'AppError',
      })
    }

    if (error.message.includes('JSON') || error.message.includes('parse')) {
      return Object.assign(new Error(ERROR_MESSAGES[ErrorType.PARSE_ERROR]), {
        type: ErrorType.PARSE_ERROR,
        severity: ErrorSeverity.MEDIUM,
        retryable: false,
        timestamp,
        name: 'AppError',
      })
    }

    return Object.assign(new Error(error.message), {
      type: ErrorType.UNKNOWN_ERROR,
      severity: ErrorSeverity.LOW,
      retryable: false,
      timestamp,
      name: 'AppError',
    })
  }

  return Object.assign(new Error(ERROR_MESSAGES[ErrorType.UNKNOWN_ERROR]), {
    type: ErrorType.UNKNOWN_ERROR,
    severity: ErrorSeverity.LOW,
    retryable: false,
    timestamp,
    name: 'AppError',
  })
}

function classifyApiError(code?: number): ErrorType {
  if (code === 408 || code === 504) {
    return ErrorType.TIMEOUT_ERROR
  }

  if (code === 0 || code === -1) {
    return ErrorType.NETWORK_ERROR
  }

  if (code !== undefined && code >= 400 && code < 500) {
    return ErrorType.BUSINESS_ERROR
  }

  if (code !== undefined && code >= 500) {
    return ErrorType.NETWORK_ERROR
  }

  return ErrorType.BUSINESS_ERROR
}

function getErrorSeverity(code?: number): ErrorSeverity {
  if (!code) return ErrorSeverity.MEDIUM

  if (code === 401 || code === 403) {
    return ErrorSeverity.HIGH
  }

  if (code >= 500) {
    return ErrorSeverity.CRITICAL
  }

  if (code >= 400 && code < 500) {
    return ErrorSeverity.MEDIUM
  }

  return ErrorSeverity.LOW
}

function isRetryableError(type: ErrorType, code?: number): boolean {
  if (type === ErrorType.NETWORK_ERROR || type === ErrorType.TIMEOUT_ERROR) {
    return true
  }

  if (code === 429 || code === 503) {
    return true
  }

  return false
}

export function formatErrorMessage(error: AppError): string {
  if (error.type === ErrorType.BUSINESS_ERROR && error.code) {
    const httpMessage = HTTP_STATUS_MESSAGES[error.code]
    if (httpMessage) {
      return `${httpMessage}: ${error.message}`
    }
  }

  const baseMessage = ERROR_MESSAGES[error.type] || error.message

  if (error.details && 'apiDetails' in error.details) {
    const details = error.details.apiDetails as Array<{
      field?: string
      message: string
    }>
    if (details && details.length > 0) {
      const detailMessages = details.map((d) =>
        d.field ? `${d.field}: ${d.message}` : d.message,
      )
      return `${baseMessage}\n${detailMessages.join(', ')}`
    }
  }

  return baseMessage
}

export function showErrorToast(error: AppError, duration?: number): void {
  const message = formatErrorMessage(error)

  switch (error.severity) {
    case ErrorSeverity.CRITICAL:
      toast.error(message, { duration: duration || 8000 })
      break
    case ErrorSeverity.HIGH:
      toast.error(message, { duration: duration || 6000 })
      break
    case ErrorSeverity.MEDIUM:
      toast.warning(message, { duration: duration || 5000 })
      break
    case ErrorSeverity.LOW:
      toast.info(message, { duration: duration || 4000 })
      break
  }
}

export function logError(error: AppError, context?: string): void {
  const logData = {
    type: error.type,
    code: error.code,
    severity: error.severity,
    message: error.message,
    details: error.details,
    timestamp: new Date(error.timestamp).toISOString(),
    context,
  }

  if (import.meta.env.DEV) {
    console.error('[ErrorHandler]', logData)
  }

  if (
    error.severity === ErrorSeverity.CRITICAL ||
    error.severity === ErrorSeverity.HIGH
  ) {
    console.error('[ErrorHandler] Critical Error:', logData)
  }
}

export function calculateBackoffDelay(
  attempt: number,
  config: RetryConfig,
): number {
  const delay =
    config.initialDelay * Math.pow(config.backoffFactor, attempt - 1)
  return Math.min(delay, config.maxDelay)
}

export async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function withRetry<T>(
  task: () => Promise<T>,
  config?: Partial<RetryConfig>,
): Promise<T> {
  const retryConfig = { ...DEFAULT_RETRY_CONFIG, ...config }
  let lastError: AppError | undefined

  for (let attempt = 1; attempt <= retryConfig.maxRetries + 1; attempt++) {
    try {
      return await task()
    } catch (error) {
      const appError = classifyError(error)
      lastError = appError

      if (!appError.retryable) {
        throw appError
      }

      if (!retryConfig.retryableErrors.includes(appError.type)) {
        throw appError
      }

      if (attempt > retryConfig.maxRetries) {
        throw appError
      }

      const delay = calculateBackoffDelay(attempt, retryConfig)

      if (import.meta.env.DEV) {
        console.log(
          `[Retry] Attempt ${attempt}/${retryConfig.maxRetries}, retrying in ${delay}ms`,
        )
      }

      await sleep(delay)
    }
  }

  throw lastError || new Error('Retry failed')
}

export async function handleApiError<T>(
  promise: Promise<T>,
  config?: ErrorHandlerConfig,
): Promise<T> {
  const { showToast = true, logError: shouldLog = true, onError } = config || {}

  try {
    return await promise
  } catch (error) {
    const appError = classifyError(error)

    if (shouldLog) {
      logError(appError)
    }

    if (showToast) {
      showErrorToast(appError)
    }

    onError?.(appError)

    throw appError
  }
}

export async function handleApiErrorWithRetry<T>(
  promise: () => Promise<T>,
  config?: ErrorHandlerConfig & { retryConfig?: Partial<RetryConfig> },
): Promise<T> {
  const {
    showToast = true,
    logError: shouldLog = true,
    onError,
    retryConfig,
  } = config || {}

  try {
    return await withRetry(promise, retryConfig)
  } catch (error) {
    const appError = classifyError(error)

    if (shouldLog) {
      logError(appError)
    }

    if (showToast) {
      showErrorToast(appError)
    }

    onError?.(appError)

    throw appError
  }
}

export function createErrorBoundary(
  handler?: (error: AppError) => void,
): (error: unknown) => void {
  return (error: unknown) => {
    const appError = classifyError(error)
    logError(appError)
    showErrorToast(appError)
    handler?.(appError)
  }
}

export function isNetworkError(error: unknown): boolean {
  if (error instanceof Error && 'type' in error) {
    return (error as AppError).type === ErrorType.NETWORK_ERROR
  }
  return false
}

export function isTimeoutError(error: unknown): boolean {
  if (error instanceof Error && 'type' in error) {
    return (error as AppError).type === ErrorType.TIMEOUT_ERROR
  }
  return false
}

export function isBusinessError(error: unknown): boolean {
  if (error instanceof Error && 'type' in error) {
    return (error as AppError).type === ErrorType.BUSINESS_ERROR
  }
  return false
}

export function isRetryable(error: unknown): boolean {
  if (error instanceof Error && 'retryable' in error) {
    return (error as AppError).retryable
  }
  return false
}
