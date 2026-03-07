export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
}

export interface PaginatedResult<T> {
  items: T[]
  total: number
  page: number
  limit: number
}

export interface ApiErrorDetails {
  field?: string
  message: string
}

export class ApiError extends Error {
  code: number
  details?: ApiErrorDetails[]

  constructor(code: number, message: string, details?: ApiErrorDetails[]) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.details = details
  }
}
