import { apiClient } from '@/api'
import type { ApiResponse } from '@/api/types'

export interface WorkflowNode {
  id: string
  versionId: string
  nodeType: string
  nodeName: string
  nodeConfig?: Record<string, unknown>
  nodeOrder: number
  positionX: number
  positionY: number
  createdAt: Date
}

export interface CreateWorkflowNodeDto {
  versionId: string
  nodeType: string
  nodeName: string
  nodeConfig?: Record<string, unknown>
  nodeOrder: number
  positionX: number
  positionY: number
}

export interface UpdateWorkflowNodeDto {
  nodeType?: string
  nodeName?: string
  nodeConfig?: Record<string, unknown>
  nodeOrder?: number
  positionX?: number
  positionY?: number
}

export const workflowNodeApi = {
  create(data: CreateWorkflowNodeDto): Promise<ApiResponse<WorkflowNode>> {
    return apiClient.post<WorkflowNode>('/workflow-node', data)
  },

  batchCreate(data: CreateWorkflowNodeDto[]): Promise<ApiResponse<WorkflowNode[]>> {
    return apiClient.post<WorkflowNode[]>('/workflow-node/batch', data)
  },

  list(versionId: string): Promise<ApiResponse<WorkflowNode[]>> {
    return apiClient.get<WorkflowNode[]>(`/workflow-node/version/${versionId}`)
  },

  getById(id: string): Promise<ApiResponse<WorkflowNode>> {
    return apiClient.get<WorkflowNode>(`/workflow-node/${id}`)
  },

  update(id: string, data: UpdateWorkflowNodeDto): Promise<ApiResponse<WorkflowNode>> {
    return apiClient.patch<WorkflowNode>(`/workflow-node/${id}`, data)
  },

  remove(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete<void>(`/workflow-node/${id}`)
  },
}

export default workflowNodeApi
