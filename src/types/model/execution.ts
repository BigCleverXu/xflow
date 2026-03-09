export interface ExecutionPath {
  nodeId: string
  edgeId?: string
  timestamp: string
  status: 'started' | 'completed' | 'error'
}

export interface ExecutionBreakpoint {
  nodeId: string
  executionPath: ExecutionPath[]
  outputCache: Map<string, any>
  timestamp: Date
}
