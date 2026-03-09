import type { ApiResponse, PaginatedResult } from '@/api/types'
import type { LogLevel } from './model/log.d'

export type WorkflowStatus = 'draft' | 'published'
export type ExecutionStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled'

export interface Workflow {
  id: string
  name: string
  description?: string
  status: WorkflowStatus
  version: number
  createdAt: string
  updatedAt: string
}

export interface WorkflowVersion {
  id: string
  workflowId: string
  version: number
  createdAt: string
}

export interface WorkflowSnapshot {
  id: string
  workflowId: string
  versionId: string
  data: Record<string, unknown>
  createdAt: string
}

export interface WorkflowNode {
  id: string
  workflowId: string
  type: string
  position: { x: number; y: number }
  config: Record<string, unknown>
  createdAt: string
  updatedAt: string
}

export interface WorkflowExecution {
  id: string
  workflowId: string
  versionNumber: number
  status: ExecutionStatus
  startTime: string | null
  endTime: string | null
  executorId: string
  executorName: string
  resultSummary: string | null
  errorMessage: string | null
  createdAt: string
}

export interface WorkflowExecutionLog {
  id: string
  executionId: string
  instanceId?: string
  nodeId?: string
  nodeType?: string
  logLevel: string
  logTime: string
  message: string
  category?: string
  source?: string
  traceId?: string
  tags?: string[]
  executionTime?: number
  metadata?: Record<string, any>
}

export interface WorkflowStatusHistory {
  id: string
  workflowId: string
  fromStatus: WorkflowStatus
  toStatus: WorkflowStatus
  changedAt: string
  changedBy?: string
}

export interface CreateWorkflowDto {
  name: string
  description?: string
}

export interface UpdateWorkflowDto {
  name?: string
  description?: string
  status?: WorkflowStatus
}

export interface CreateWorkflowVersionDto {
  workflowId: string
  versionNumber: number
  description?: string
  creatorId: string
  creatorName: string
}

export interface CreateWorkflowSnapshotDto {
  workflowId: string
  versionId: string
  data: Record<string, unknown>
}

export interface CreateWorkflowNodeDto {
  workflowId: string
  type: string
  position: { x: number; y: number }
  config?: Record<string, unknown>
}

export interface UpdateWorkflowNodeDto {
  type?: string
  position?: { x: number; y: number }
  config?: Record<string, unknown>
}

export interface CreateWorkflowExecutionDto {
  workflowId: string
  versionNumber: number
  executorId: string
  executorName: string
}

export interface CreateWorkflowExecutionLogDto {
  executionId: string
  nodeId: string
  level: LogLevel
  message: string
}

export interface CreateWorkflowStatusHistoryDto {
  workflowId: string
  fromStatus: WorkflowStatus
  toStatus: WorkflowStatus
  changedBy?: string
}

export { ApiResponse, PaginatedResult }
