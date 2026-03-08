import { apiClient } from '@/api'
import type { ApiResponse, PaginatedResult } from '@/api/types'
import type { Workflow, WorkflowStatus, ExecuteWorkflowDto, ExecuteWorkflowResponse, ExecutionInfoResponse } from '@/types/api/index'

export interface CreateWorkflowDto {
  name: string
  description?: string
  creatorId: string
  creatorName: string
}

export interface UpdateWorkflowDto {
  name?: string
  description?: string
}

export interface WorkflowListParams {
  page?: number
  limit?: number
  status?: WorkflowStatus
  creatorId?: string
  name?: string
}

export interface WorkflowActionDto {
  userId: string
  userName: string
}

export const workflowApi = {
  create(data: CreateWorkflowDto): Promise<ApiResponse<Workflow>> {
    return apiClient.post<Workflow>('/workflow', data)
  },

  list(params: WorkflowListParams): Promise<ApiResponse<PaginatedResult<Workflow>>> {
    const searchParams = new URLSearchParams()
    if (params.page) searchParams.append('page', String(params.page))
    if (params.limit) searchParams.append('limit', String(params.limit))
    if (params.status) searchParams.append('status', params.status)
    if (params.creatorId) searchParams.append('creatorId', params.creatorId)
    if (params.name) searchParams.append('name', params.name)
    const query = searchParams.toString()
    return apiClient.get<PaginatedResult<Workflow>>(`/workflow${query ? `?${query}` : ''}`)
  },

  getById(id: string): Promise<ApiResponse<Workflow>> {
    return apiClient.get<Workflow>(`/workflow/${id}`)
  },

  update(id: string, data: UpdateWorkflowDto): Promise<ApiResponse<Workflow>> {
    return apiClient.patch<Workflow>(`/workflow/${id}`, data)
  },

  remove(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete<void>(`/workflow/${id}`)
  },

  publish(id: string, versionNumber?: number): Promise<ApiResponse<Workflow>> {
    const params = versionNumber ? `?versionNumber=${versionNumber}` : ''
    return apiClient.post<Workflow>(`/workflow/${id}/publish${params}`)
  },

  execute(id: string, data: ExecuteWorkflowDto): Promise<ApiResponse<ExecuteWorkflowResponse>> {
    return apiClient.post<ExecuteWorkflowResponse>(`/workflow/${id}/execute`, data)
  },

  getExecutionInfo(id: string): Promise<ApiResponse<ExecutionInfoResponse>> {
    return apiClient.get<ExecutionInfoResponse>(`/workflow/${id}/execution-info`)
  },

  executeByInstanceId(instanceId: string, data: ExecuteWorkflowDto): Promise<ApiResponse<ExecuteWorkflowResponse>> {
    return apiClient.post<ExecuteWorkflowResponse>(`/workflow/instance/${instanceId}/execute`, data)
  },

  getExecutionInfoByInstanceId(instanceId: string): Promise<ApiResponse<ExecutionInfoResponse>> {
    return apiClient.get<ExecutionInfoResponse>(`/workflow/instance/${instanceId}/execution-info`)
  }
}

export default workflowApi
