import { apiClient } from '@/api'
import type { ApiResponse, PaginatedResult } from '@/api/types'
import { buildQueryString } from '@/api/utils'
import type {
  Workflow,
  ExecuteWorkflowDto,
  ExecuteWorkflowResponse,
  ExecutionInfoResponse,
} from '@/types/api/index'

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
  creatorId?: string
  name?: string
}

export const workflowApi = {
  create(data: CreateWorkflowDto): Promise<ApiResponse<Workflow>> {
    return apiClient.post<Workflow>('/workflow', data)
  },

  list(
    params: WorkflowListParams,
  ): Promise<ApiResponse<PaginatedResult<Workflow>>> {
    const query = buildQueryString(params)
    return apiClient.get<PaginatedResult<Workflow>>(`/workflow${query}`)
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

  executeByInstanceId(
    instanceId: string,
    data: ExecuteWorkflowDto,
  ): Promise<ApiResponse<ExecuteWorkflowResponse>> {
    return apiClient.post<ExecuteWorkflowResponse>(
      `/workflow/instance/${instanceId}/execute`,
      data,
    )
  },

  getExecutionInfoByInstanceId(
    instanceId: string,
  ): Promise<ApiResponse<ExecutionInfoResponse>> {
    return apiClient.get<ExecutionInfoResponse>(
      `/workflow/instance/${instanceId}/execution-info`,
    )
  },
}

export default workflowApi
