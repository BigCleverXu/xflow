import { apiClient } from '@/api'
import type {
  ApiResponse,
  WorkflowVersion,
  CreateWorkflowVersionDto,
  Workflow,
} from '@/types/api/index'

const BASE_PATH = '/workflow-version'

export const workflowVersionApi = {
  create(
    workflowId: string,
    data: CreateWorkflowVersionDto,
  ): Promise<ApiResponse<WorkflowVersion>> {
    return apiClient.post<WorkflowVersion>(`${BASE_PATH}/${workflowId}`, data)
  },

  list(workflowId: string): Promise<ApiResponse<WorkflowVersion[]>> {
    return apiClient.get<WorkflowVersion[]>(
      `${BASE_PATH}/workflow/${workflowId}`,
    )
  },

  getById(id: string): Promise<ApiResponse<WorkflowVersion>> {
    return apiClient.get<WorkflowVersion>(`${BASE_PATH}/${id}`)
  },

  getLatest(workflowId: string): Promise<ApiResponse<WorkflowVersion>> {
    return apiClient.get<WorkflowVersion>(
      `${BASE_PATH}/workflow/${workflowId}/latest`,
    )
  },

  getPublished(
    workflowId: string,
  ): Promise<ApiResponse<WorkflowVersion | null>> {
    return apiClient.get<WorkflowVersion | null>(
      `${BASE_PATH}/workflow/${workflowId}/published`,
    )
  },

  rollback(
    workflowId: string,
    versionNumber: number,
  ): Promise<ApiResponse<Workflow>> {
    return apiClient.post<Workflow>(
      `${BASE_PATH}/rollback/${workflowId}/${versionNumber}`,
    )
  },

  copyVersion(
    workflowId: string,
    versionNumber: number,
  ): Promise<ApiResponse<WorkflowVersion>> {
    return apiClient.post<WorkflowVersion>(
      `${BASE_PATH}/copy/${workflowId}/${versionNumber}`,
    )
  },
}
