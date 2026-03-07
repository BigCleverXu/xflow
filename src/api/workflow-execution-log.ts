import { apiClient } from '@/api'
import type { ApiResponse, WorkflowExecutionLog, CreateWorkflowExecutionLogDto } from '@/types/api/index'

const BASE_PATH = '/workflow-execution-log'

export function createExecutionLog(data: CreateWorkflowExecutionLogDto): Promise<ApiResponse<WorkflowExecutionLog>> {
  return apiClient.post<WorkflowExecutionLog>(BASE_PATH, data)
}

export function batchCreateExecutionLogs(data: CreateWorkflowExecutionLogDto[]): Promise<ApiResponse<WorkflowExecutionLog[]>> {
  return apiClient.post<WorkflowExecutionLog[]>(`${BASE_PATH}/batch`, data)
}

export function listExecutionLogs(executionId: string): Promise<ApiResponse<WorkflowExecutionLog[]>> {
  return apiClient.get<WorkflowExecutionLog[]>(`${BASE_PATH}/execution/${executionId}`)
}

export function getExecutionLogById(id: string): Promise<ApiResponse<WorkflowExecutionLog>> {
  return apiClient.get<WorkflowExecutionLog>(`${BASE_PATH}/${id}`)
}

export function getByLevel(executionId: string, level: string): Promise<ApiResponse<WorkflowExecutionLog[]>> {
  return apiClient.get<WorkflowExecutionLog[]>(`${BASE_PATH}/execution/${executionId}/level/${level}`)
}

export function getByNode(executionId: string, nodeId: string): Promise<ApiResponse<WorkflowExecutionLog[]>> {
  return apiClient.get<WorkflowExecutionLog[]>(`${BASE_PATH}/execution/${executionId}/node/${nodeId}`)
}

export function removeByExecution(executionId: string): Promise<ApiResponse<void>> {
  return apiClient.delete<void>(`${BASE_PATH}/execution/${executionId}`)
}
