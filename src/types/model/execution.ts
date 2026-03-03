export interface ExecutionPath {
  nodeId: string
  edgeId?: string
  timestamp: Date
  status: 'started' | 'completed' | 'error'
}

export interface ExecutionBreakpoint {
  nodeId: string
  executionPath: ExecutionPath[]
  outputCache: Map<string, any>
  timestamp: Date
}
