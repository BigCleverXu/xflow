export type LogLevel = 'DEBUG' | 'INFO' | 'WARNING' | 'ERROR' | 'FATAL'

export type LogCategory = 'SYSTEM' | 'EXECUTION' | 'PERFORMANCE' | 'AUDIT'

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
  category?: LogCategory
  source?: string
  traceId?: string
  tags?: string[]
  metadata?: Record<string, any>
}

export interface LogConfig {
  maxLogs: number
  retentionDays: number
  enablePersistence: boolean
  minLevel: LogLevel
  enableConsole: boolean
  categories?: LogCategory[]
}

export interface LogFilter {
  level?: LogLevel
  search?: string
  nodeId?: string
  nodeType?: string
  category?: LogCategory
  categories?: LogCategory[]
  source?: string
  traceId?: string
  startTime?: Date
  endTime?: Date
}

export interface LogStats {
  total: number
  info: number
  warning: number
  error: number
  debug: number
  fatal: number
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
