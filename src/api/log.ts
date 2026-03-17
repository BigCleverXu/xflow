import { apiClient } from '@/api'
import { buildQueryString } from '@/api/utils'
import type {
  ApiResponse,
  LogEntry,
  WorkflowExecutionLog,
} from '@/types/api/index'

const BASE_PATH = '/log'

export function getLogsByExecution(
  executionId: string,
): Promise<ApiResponse<LogEntry[]>> {
  return apiClient.get<LogEntry[]>(`${BASE_PATH}/execution/${executionId}`)
}

export function getLogsByTraceId(
  traceId: string,
): Promise<ApiResponse<LogEntry[]>> {
  return apiClient.get<LogEntry[]>(`${BASE_PATH}/trace/${traceId}`)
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
  },
): Promise<
  ApiResponse<{
    items: WorkflowExecutionLog[]
    total: number
    page: number
    limit: number
  }>
> {
  const query = buildQueryString(params ?? {})
  return apiClient.get<{
    items: WorkflowExecutionLog[]
    total: number
    page: number
    limit: number
  }>(`/workflow-execution-log/instance/${instanceId}${query}`)
}
