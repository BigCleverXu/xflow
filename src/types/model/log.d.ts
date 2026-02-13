export type LogLevel = 'INFO' | 'WARNING' | 'ERROR' | 'DEBUG'

export interface LogEntryDetails {
  nodeId?: string
  nodeType?: string
  edgeId?: string
  executionStatus?: 'started' | 'completed' | 'error' | 'skipped'
  inputData?: any
  outputData?: any
  duration?: number
  [key: string]: any
}

export interface LogEntry {
  id: string
  timestamp: Date
  level: LogLevel
  message: string
  details?: LogEntryDetails
}

export interface LogFilter {
  level?: LogLevel
  search?: string
  nodeId?: string
  nodeType?: string
}

export interface LogStats {
  total: number
  info: number
  warning: number
  error: number
  debug: number
}

export interface ExecutionLogEntry extends LogEntry {
  details: LogEntryDetails & {
    nodeId: string
    nodeType: string
  }
}

export type ExecutionLogFilter = LogFilter & {
  executionStatus?: 'started' | 'completed' | 'error' | 'skipped'
}
