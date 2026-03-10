import { apiClient } from '@/api'
import type { ApiResponse, WorkflowExecutionLog } from '@/types/api/index'

const BASE_PATH = '/workflow-execution-log'

export function listExecutionLogs(executionId: string): Promise<ApiResponse<WorkflowExecutionLog[]>> {
  return apiClient.get<WorkflowExecutionLog[]>(`${BASE_PATH}/execution/${executionId}`)
}
