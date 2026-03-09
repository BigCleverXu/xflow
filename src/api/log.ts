import { apiClient } from '@/api'
import type { ApiResponse, CreateLogDto, LogEntry, LogLevel } from '@/types/api/index'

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
