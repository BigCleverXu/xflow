export type WorkflowStatus = 'draft' | 'published'

export type VersionStatus = 'draft' | 'published' | 'history'

export type ExecutionStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled'

export type LogLevel = 'DEBUG' | 'INFO' | 'WARNING' | 'ERROR' | 'FATAL'

export type LogCategory = 'SYSTEM' | 'EXECUTION' | 'PERFORMANCE' | 'AUDIT'

export type DataType = 'any' | 'string' | 'number' | 'boolean' | 'object' | 'array' | 'null' | 'undefined'

export interface Workflow {
  id: string
  name: string
  description?: string
  status: WorkflowStatus
  currentVersion: number
  currentVersionStatus: VersionStatus
  creatorId: string
  creatorName: string
  createdAt: string
  updatedAt: string
  latestPublishedVersion?: number
  latestPublishedAt?: string
  instanceId: string
}

export interface WorkflowVersion {
  id: string
  workflowId: string
  versionNumber: number
  description?: string
  status?: VersionStatus
  creatorId: string
  creatorName: string
  createdAt: string
}

export interface WorkflowSnapshot {
  id: string
  versionId?: string
  workflowId: string
  definition: Record<string, any>
  createdAt: string
}

export interface WorkflowNode {
  id: string
  versionId: string
  nodeType: string
  nodeName: string
  nodeConfig?: Record<string, any>
  nodeOrder: number
  positionX: number
  positionY: number
  createdAt: string
}

export interface WorkflowExecution {
  id: string
  workflowId: string
  versionNumber: number
  status: ExecutionStatus
  startTime?: string
  endTime?: string
  executorId: string
  executorName: string
  resultSummary?: string
  errorMessage?: string
  skipPublishCheck: boolean
  createdAt: string
}

export interface WorkflowExecutionLog {
  id: string
  executionId: string
  logTime: string
  logLevel: LogLevel
  message: string
  nodeId?: string
  nodeType?: string
  operatorId?: string
  metadata?: Record<string, any>
  instanceId?: string
  category?: LogCategory
  source?: string
  traceId?: string
  tags?: string[]
  executionTime?: number
}

export interface WorkflowStatusHistory {
  id: string
  workflowId: string
  fromStatus?: string
  toStatus: string
  changedAt: string
  changedById: string
  changedByName: string
  reason?: string
}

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

export interface CreateWorkflowVersionDto {
  workflowId: string
  versionNumber: number
  description?: string
  creatorId: string
  creatorName: string
}

export interface CreateWorkflowSnapshotDto {
  versionId?: string
  workflowId: string
  definition: Record<string, any>
}

export interface CreateWorkflowNodeDto {
  versionId: string
  nodeType: string
  nodeName: string
  nodeConfig?: Record<string, any>
  nodeOrder: number
  positionX: number
  positionY: number
}

export interface UpdateWorkflowNodeDto {
  nodeType?: string
  nodeName?: string
  nodeConfig?: Record<string, any>
  nodeOrder?: number
  positionX?: number
  positionY?: number
}

export interface CreateWorkflowExecutionDto {
  workflowId: string
  versionNumber: number
  executorId: string
  executorName: string
  inputVariables?: Record<string, any>
  skipPublishCheck?: boolean
}

export interface CreateWorkflowExecutionLogDto {
  executionId: string
  logLevel: LogLevel
  message: string
  nodeId?: string
  nodeType?: string
  operatorId?: string
  metadata?: Record<string, any>
  instanceId?: string
}

export interface CreateWorkflowStatusHistoryDto {
  workflowId: string
  fromStatus?: string
  toStatus: string
  changedById: string
  changedByName: string
  reason?: string
}

export interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

export interface PaginatedResult<T> {
  items: T[]
  total: number
  page: number
  limit: number
}

export interface ExecuteWorkflowDto {
  variables: Record<string, any>
}

export interface ExecuteWorkflowResponse {
  executionId: string
  status: ExecutionStatus
  output: Record<string, any>
  startTime: string
  endTime?: string
  errorMessage?: string
}

export interface VariableDefinition {
  id: string
  name: string
  type: DataType
  required?: boolean
  isFixedValue?: boolean
  fixedValue?: any
  sourceNodeId?: string
  sourceFieldPath?: string
  value?: any
  children?: VariableDefinition[]
}

export interface ExecutionInfoResponse {
  workflowId: string
  executionUrl: string
  inputVariables: VariableDefinition[]
  outputVariables: VariableDefinition[]
}

export interface ExecutionProgressDto {
  executionId: string
  status: ExecutionStatus
  currentNodeId?: string
  currentNodeText?: string
  completedNodes: number
  totalNodes: number
  percentage: number
  startTime?: string
  endTime?: string
  errorMessage?: string
}

export interface NodeExecutionLogDto {
  id: string
  executionId: string
  nodeId: string
  nodeType: string
  nodeText?: string
  status: 'started' | 'completed' | 'error'
  startTime: string
  endTime?: string
  inputData?: Record<string, any>
  outputData?: Record<string, any>
  errorMessage?: string
  duration?: number
}

export interface QueryExecutionLogsParams {
  page?: number
  limit?: number
  status?: 'started' | 'completed' | 'error'
  nodeType?: string
}

export interface ExecutionLogsResponseDto {
  items: NodeExecutionLogDto[]
  total: number
  page: number
  limit: number
}

export interface CreateLogDto {
  level: LogLevel
  message: string
  category?: LogCategory
  source?: string
  traceId?: string
  executionId?: string
  nodeId?: string
  nodeType?: string
  tags?: string[]
  metadata?: Record<string, any>
}

export interface LogEntry {
  id: string
  timestamp: string
  level: LogLevel
  message: string
  category?: LogCategory
  source?: string
  traceId?: string
  executionId?: string
  nodeId?: string
  nodeType?: string
  tags?: string[]
  metadata?: Record<string, any>
  createdAt: string
}
