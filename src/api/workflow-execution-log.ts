import { apiClient } from '@/api'
import type {
  ApiResponse,
  WorkflowExecutionLog,
  LogLevel,
} from '@/types/api/index'

const BASE_PATH = '/workflow-execution-log'

export interface ExecutionLogsResponse {
  items: WorkflowExecutionLog[]
  total: number
  page: number
  limit: number
}

export interface ExecutionLogsListResponse {
  items: WorkflowExecutionLog[]
}

export function listExecutionLogs(
  executionId: string,
): Promise<ApiResponse<ExecutionLogsResponse>> {
  return apiClient.get<ExecutionLogsResponse>(
    `${BASE_PATH}/execution/${executionId}`,
  )
}

export function listAllExecutionLogs(
  executionId: string,
  logLevel?: LogLevel,
): Promise<ApiResponse<ExecutionLogsListResponse>> {
  return apiClient.get<ExecutionLogsListResponse>(
    `${BASE_PATH}/execution/${executionId}/all`,
    {
      params: logLevel ? { logLevel } : undefined,
    },
  )
}
