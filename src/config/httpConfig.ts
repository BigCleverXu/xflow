import type { Component } from 'vue'
import { FileCode, Upload, FileText } from 'lucide-vue-next'

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'

export const HTTP_METHODS: HttpMethod[] = [
  'GET',
  'POST',
  'PUT',
  'DELETE',
  'PATCH',
]

export const HTTP_DEFAULTS = {
  url: 'http://localhost:1880/api',
  timeout: 5000,
  contentType: 'application/json',
  retry: 0,
} as const

export interface PresetHeader {
  key: string
  label: string
  description: string
  presetValues?: string[]
}

export const HTTP_PRESET_HEADERS: PresetHeader[] = [
  {
    key: 'Content-Type',
    label: 'Content-Type',
    description: '内容类型',
    presetValues: [
      'application/json',
      'application/x-www-form-urlencoded',
      'multipart/form-data',
      'text/plain',
      'text/html',
      'application/xml',
    ],
  },
  {
    key: 'Accept',
    label: 'Accept',
    description: '接受类型',
    presetValues: ['application/json', 'text/html', 'application/xml', '*/*'],
  },
  {
    key: 'User-Agent',
    label: 'User-Agent',
    description: '用户代理',
    presetValues: [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      'Mozilla/5.0 (iPhone; CPU iPhone OS like Mac OS X) AppleWebKit/605.1.15',
      'PostmanRuntime/7.26.8',
      'node-fetch/1.0',
    ],
  },
  {
    key: 'Cache-Control',
    label: 'Cache-Control',
    description: '缓存控制',
    presetValues: ['no-cache', 'no-store', 'max-age=0', 'must-revalidate'],
  },
  {
    key: 'Accept-Encoding',
    label: 'Accept-Encoding',
    description: '接受编码',
    presetValues: ['gzip', 'deflate', 'br', 'gzip, deflate, br'],
  },
  {
    key: 'Accept-Language',
    label: 'Accept-Language',
    description: '接受语言',
    presetValues: ['zh-CN', 'en-US', 'zh-CN,zh;q=0.9,en;q=0.8'],
  },
]

export interface AuthPreset {
  key: string
  label: string
  description: string
  location: 'header' | 'query'
  paramKey: string
  prefix?: string
}

export const HTTP_AUTH_PRESETS: AuthPreset[] = [
  {
    key: 'bearer',
    label: 'Bearer Token',
    description: 'OAuth 2.0令牌认证',
    location: 'header',
    paramKey: 'Authorization',
    prefix: 'Bearer ',
  },
  {
    key: 'basic',
    label: 'Basic Auth',
    description: 'HTTP基础认证',
    location: 'header',
    paramKey: 'Authorization',
    prefix: 'Basic ',
  },
  {
    key: 'apiKeyHeader',
    label: 'API Key (Header)',
    description: '请求头传递API密钥',
    location: 'header',
    paramKey: 'X-API-Key',
  },
  {
    key: 'apiKeyQuery',
    label: 'API Key (Query)',
    description: 'URL参数传递API密钥',
    location: 'query',
    paramKey: 'api_key',
  },
]

export type BodyContentType = 'json' | 'form-data' | 'x-www-form-urlencoded'

export interface ContentTypeOption {
  value: BodyContentType
  label: string
  description: string
  icon: Component
}

export const HTTP_CONTENT_TYPES: ContentTypeOption[] = [
  {
    value: 'json',
    label: 'JSON',
    description: 'application/json',
    icon: FileCode,
  },
  {
    value: 'form-data',
    label: 'Form-Data',
    description: 'multipart/form-data',
    icon: Upload,
  },
  {
    value: 'x-www-form-urlencoded',
    label: 'x-www-form-urlencoded',
    description: 'application/x-www-form-urlencoded',
    icon: FileText,
  },
]

export const HTTP_METHOD_COLORS: Record<HttpMethod, string> = {
  GET: '#52c41a',
  POST: '#1890ff',
  PUT: '#fa8c16',
  DELETE: '#ff4d4f',
  PATCH: '#722ed1',
}

export function isPresetHeaderKey(key: string): boolean {
  return HTTP_PRESET_HEADERS.some((p) => p.key === key)
}

export function getPresetHeader(key: string): PresetHeader | undefined {
  return HTTP_PRESET_HEADERS.find((p) => p.key === key)
}

export function getAuthPreset(key: string): AuthPreset | undefined {
  return HTTP_AUTH_PRESETS.find((p) => p.key === key)
}
