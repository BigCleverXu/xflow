import { apiClient } from '@/api'
import type { ApiResponse, PaginatedResult } from '@/api/types'
import { buildQueryString } from '@/api/utils'
import type {
  WorkflowExecution,
  CreateWorkflowExecutionDto,
  ExecutionStatus,
  ExecutionProgressDto,
  NodeExecutionLogDto,
  QueryExecutionLogsParams,
  ExecutionLogsResponseDto,
} from '@/types/api/index'

const BASE_PATH = '/workflow-execution'

export interface WorkflowExecutionListParams {
  page?: number
  limit?: number
  status?: ExecutionStatus
  workflowId?: string
  startTime?: string
  endTime?: string
}

export interface UpdateExecutionStatusDto {
  status: ExecutionStatus
}

export interface CompleteExecutionDto {
  resultSummary: string
}

export interface FailExecutionDto {
  errorMessage: string
}

export const workflowExecutionApi = {
  create(
    data: CreateWorkflowExecutionDto,
  ): Promise<ApiResponse<WorkflowExecution>> {
    return apiClient.post<WorkflowExecution>(BASE_PATH, data)
  },

  list(
    params: WorkflowExecutionListParams,
  ): Promise<ApiResponse<PaginatedResult<WorkflowExecution>>> {
    const query = buildQueryString(params)
    return apiClient.get<PaginatedResult<WorkflowExecution>>(
      `${BASE_PATH}${query}`,
    )
  },

  getById(id: string): Promise<ApiResponse<WorkflowExecution>> {
    return apiClient.get<WorkflowExecution>(`${BASE_PATH}/${id}`)
  },

  getByWorkflowId(
    workflowId: string,
  ): Promise<ApiResponse<WorkflowExecution[]>> {
    return apiClient.get<WorkflowExecution[]>(
      `${BASE_PATH}/workflow/${workflowId}`,
    )
  },

  updateStatus(
    id: string,
    data: UpdateExecutionStatusDto,
  ): Promise<ApiResponse<WorkflowExecution>> {
    return apiClient.patch<WorkflowExecution>(`${BASE_PATH}/${id}/status`, data)
  },

  start(id: string): Promise<ApiResponse<WorkflowExecution>> {
    return apiClient.post<WorkflowExecution>(`${BASE_PATH}/${id}/start`)
  },

  complete(
    id: string,
    data: CompleteExecutionDto,
  ): Promise<ApiResponse<WorkflowExecution>> {
    return apiClient.post<WorkflowExecution>(
      `${BASE_PATH}/${id}/complete`,
      data,
    )
  },

  fail(
    id: string,
    data: FailExecutionDto,
  ): Promise<ApiResponse<WorkflowExecution>> {
    return apiClient.post<WorkflowExecution>(`${BASE_PATH}/${id}/fail`, data)
  },

  cancel(id: string): Promise<ApiResponse<WorkflowExecution>> {
    return apiClient.post<WorkflowExecution>(`${BASE_PATH}/${id}/cancel`)
  },

  getProgress(id: string): Promise<ApiResponse<ExecutionProgressDto>> {
    return apiClient.get<ExecutionProgressDto>(`${BASE_PATH}/${id}/progress`)
  },

  getLogs(
    id: string,
    params?: QueryExecutionLogsParams,
  ): Promise<ApiResponse<ExecutionLogsResponseDto>> {
    const query = buildQueryString(params ?? {})
    return apiClient.get<ExecutionLogsResponseDto>(
      `${BASE_PATH}/${id}/logs${query}`,
    )
  },

  getNodeLog(
    executionId: string,
    nodeId: string,
  ): Promise<ApiResponse<NodeExecutionLogDto>> {
    return apiClient.get<NodeExecutionLogDto>(
      `${BASE_PATH}/${executionId}/nodes/${nodeId}/log`,
    )
  },
}
