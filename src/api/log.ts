import { apiClient } from '@/api'
import type { ApiResponse, CreateLogDto, LogEntry, LogLevel, WorkflowExecutionLog } from '@/types/api/index'

const BASE_PATH = '/log'

export function createLog(data: CreateLogDto): Promise<ApiResponse<LogEntry>> {
  return apiClient.post<LogEntry>(BASE_PATH, data)
}

export function batchCreateLogs(data: CreateLogDto[]): Promise<ApiResponse<LogEntry[]>> {
  return apiClient.post<LogEntry[]>(`${BASE_PATH}/batch`, data)
}

export function getLogsByExecution(executionId: string): Promise<ApiResponse<LogEntry[]>> {
  return apiClient.get<LogEntry[]>(`${BASE_PATH}/execution/${executionId}`)
}

export function getLogsByTraceId(traceId: string): Promise<ApiResponse<LogEntry[]>> {
  return apiClient.get<LogEntry[]>(`${BASE_PATH}/trace/${traceId}`)
}

export function getLogsByLevel(level: LogLevel): Promise<ApiResponse<LogEntry[]>> {
  return apiClient.get<LogEntry[]>(`${BASE_PATH}/level/${level}`)
}

export function getLogsByInstanceId(
  instanceId: string,
  params?: {
    page?: number
    limit?: number
    logLevel?: string
    category?: string
    startTime?: string
    endTime?: string
    search?: string
  }
): Promise<ApiResponse<{ items: WorkflowExecutionLog[]; total: number; page: number; limit: number }>> {
  const searchParams = new URLSearchParams()
  if (params?.page !== undefined) searchParams.set('page', String(params.page))
  if (params?.limit !== undefined) searchParams.set('limit', String(params.limit))
  if (params?.logLevel) searchParams.set('logLevel', params.logLevel)
  if (params?.category) searchParams.set('category', params.category)
  if (params?.startTime) {
    searchParams.set('startTime', params.startTime)
  }
  if (params?.endTime) {
    searchParams.set('endTime', params.endTime)
  }
  if (params?.search) {
    searchParams.set('search', params.search)
  }
  const queryString = searchParams.toString()
  const url = queryString ? `/workflow-execution-log/instance/${instanceId}?${queryString}` : `/workflow-execution-log/instance/${instanceId}`
  return apiClient.get<{ items: WorkflowExecutionLog[]; total: number; page: number; limit: number }>(url)
}
