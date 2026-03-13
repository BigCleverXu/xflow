import { apiClient } from '@/api'
import type {
  ApiResponse,
  WorkflowSnapshot,
  CreateWorkflowSnapshotDto,
} from '@/types/api/index'

const BASE_PATH = '/workflow-snapshot'

export const workflowSnapshotApi = {
  create(
    data: CreateWorkflowSnapshotDto,
  ): Promise<ApiResponse<WorkflowSnapshot>> {
    return apiClient.post<WorkflowSnapshot>(BASE_PATH, data)
  },

  saveDraft(
    workflowId: string,
    definition: Record<string, any>,
    versionId?: string,
  ): Promise<ApiResponse<WorkflowSnapshot>> {
    return apiClient.post<WorkflowSnapshot>(
      `${BASE_PATH}/draft/${workflowId}`,
      {
        definition,
        versionId,
      },
    )
  },

  getDraft(workflowId: string): Promise<ApiResponse<WorkflowSnapshot>> {
    return apiClient.get<WorkflowSnapshot>(`${BASE_PATH}/draft/${workflowId}`)
  },

  getByVersionId(versionId: string): Promise<ApiResponse<WorkflowSnapshot>> {
    return apiClient.get<WorkflowSnapshot>(`${BASE_PATH}/version/${versionId}`)
  },

  list(workflowId: string): Promise<ApiResponse<WorkflowSnapshot[]>> {
    return apiClient.get<WorkflowSnapshot[]>(
      `${BASE_PATH}/workflow/${workflowId}`,
    )
  },

  getById(id: string): Promise<ApiResponse<WorkflowSnapshot>> {
    return apiClient.get<WorkflowSnapshot>(`${BASE_PATH}/${id}`)
  },

  restore(versionId: string): Promise<ApiResponse<Record<string, unknown>>> {
    return apiClient.get<Record<string, unknown>>(
      `${BASE_PATH}/restore/${versionId}`,
    )
  },
}
