export type LogLevel = 'INFO' | 'WARNING' | 'ERROR' | 'DEBUG'

export interface LogEntry {
  id: string
  timestamp: Date
  level: LogLevel
  message: string
  details?: Record<string, any>
}

export interface LogFilter {
  level?: LogLevel
  search?: string
}

export interface LogStats {
  total: number
  info: number
  warning: number
  error: number
  debug: number
}
