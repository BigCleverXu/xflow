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
    startTime?: Date | string
    endTime?: Date | string
  }
): Promise<ApiResponse<{ data: WorkflowExecutionLog[]; total: number; page: number; limit: number }>> {
  const searchParams = new URLSearchParams()
  if (params?.page !== undefined) searchParams.set('page', String(params.page))
  if (params?.limit !== undefined) searchParams.set('limit', String(params.limit))
  if (params?.logLevel) searchParams.set('logLevel', params.logLevel)
  if (params?.category) searchParams.set('category', params.category)
  if (params?.startTime) {
    const startTimeStr = params.startTime instanceof Date ? params.startTime.toISOString() : params.startTime
    searchParams.set('startTime', startTimeStr)
  }
  if (params?.endTime) {
    const endTimeStr = params.endTime instanceof Date ? params.endTime.toISOString() : params.endTime
    searchParams.set('endTime', endTimeStr)
  }
  const queryString = searchParams.toString()
  const url = queryString ? `/workflow-execution-log/instance/${instanceId}?${queryString}` : `/workflow-execution-log/instance/${instanceId}`
  return apiClient.get<{ data: WorkflowExecutionLog[]; total: number; page: number; limit: number }>(url)
}
