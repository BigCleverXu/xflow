import { apiClient } from '@/api'
import type { ApiResponse, WorkflowStatusHistory, CreateWorkflowStatusHistoryDto } from '@/types/api/index'

const BASE_PATH = '/workflow-status-history'

export async function createStatusHistory(data: CreateWorkflowStatusHistoryDto): Promise<ApiResponse<WorkflowStatusHistory>> {
  return apiClient.post<WorkflowStatusHistory>(BASE_PATH, data)
}

export async function listStatusHistory(workflowId: string): Promise<ApiResponse<WorkflowStatusHistory[]>> {
  return apiClient.get<WorkflowStatusHistory[]>(`${BASE_PATH}/workflow/${workflowId}`)
}

export async function getStatusHistoryById(id: string): Promise<ApiResponse<WorkflowStatusHistory>> {
  return apiClient.get<WorkflowStatusHistory>(`${BASE_PATH}/${id}`)
}

export async function getLatest(workflowId: string): Promise<ApiResponse<WorkflowStatusHistory>> {
  return apiClient.get<WorkflowStatusHistory>(`${BASE_PATH}/workflow/${workflowId}/latest`)
}
