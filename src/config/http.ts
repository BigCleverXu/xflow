/**
 * HTTP request configuration for the workflow application.
 * Contains HTTP method options, default properties, and related configurations.
 */

/**
 * Supported HTTP methods.
 */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'

/**
 * HTTP method options for form selection.
 */
export const HTTP_METHOD_OPTIONS: { value: HttpMethod; label: string }[] = [
  { value: 'GET', label: 'GET (获取)' },
  { value: 'POST', label: 'POST (创建)' },
  { value: 'PUT', label: 'PUT (更新)' },
  { value: 'DELETE', label: 'DELETE (删除)' },
  { value: 'PATCH', label: 'PATCH (部分更新)' }
]

/**
 * Default properties for HTTP request nodes.
 */
export const DEFAULT_HTTP_REQUEST_PROPERTIES = {
  method: 'GET' as HttpMethod,
  url: '',
  headers: {},
  body: '',
  timeout: 30000,
  outputProperties: []
}

/**
 * Default timeout for HTTP requests in milliseconds.
 */
export const DEFAULT_HTTP_TIMEOUT = 30000

/**
 * Content types for HTTP requests.
 */
export const CONTENT_TYPES = {
  JSON: 'application/json',
  FORM: 'application/x-www-form-urlencoded',
  MULTIPART: 'multipart/form-data',
  TEXT: 'text/plain'
} as const

/**
 * Get HTTP method options for dropdown selection.
 * @returns Array of HTTP method options
 */
export function getHttpMethodOptions(): { value: HttpMethod; label: string }[] {
  return HTTP_METHOD_OPTIONS
}

/**
 * Check if HTTP method supports request body.
 * @param method - The HTTP method
 * @returns True if method supports body
 */
export function methodSupportsBody(method: HttpMethod): boolean {
  return ['POST', 'PUT', 'PATCH'].includes(method)
}
