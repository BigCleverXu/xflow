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

export function getByInstanceId(
  instanceId: string,
  params?: { page?: number; limit?: number; logLevel?: string }
): Promise<ApiResponse<{ data: WorkflowExecutionLog[]; total: number; page: number; limit: number }>> {
  const searchParams = new URLSearchParams()
  if (params?.page !== undefined) searchParams.set('page', String(params.page))
  if (params?.limit !== undefined) searchParams.set('limit', String(params.limit))
  if (params?.logLevel) searchParams.set('logLevel', params.logLevel)
  const queryString = searchParams.toString()
  const url = queryString ? `${BASE_PATH}/instance/${instanceId}?${queryString}` : `${BASE_PATH}/instance/${instanceId}`
  return apiClient.get<{ data: WorkflowExecutionLog[]; total: number; page: number; limit: number }>(url)
}
