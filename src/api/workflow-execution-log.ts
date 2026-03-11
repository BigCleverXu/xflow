import { apiClient } from '@/api'
import type { ApiResponse, WorkflowExecutionLog } from '@/types/api/index'

const BASE_PATH = '/workflow-execution-log'

export interface ExecutionLogsResponse {
  items: WorkflowExecutionLog[]
  total: number
  page: number
  limit: number
}

export function listExecutionLogs(executionId: string): Promise<ApiResponse<ExecutionLogsResponse>> {
  return apiClient.get<ExecutionLogsResponse>(`${BASE_PATH}/execution/${executionId}`)
}
