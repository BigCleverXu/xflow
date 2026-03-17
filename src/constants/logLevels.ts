/**
 * Log level constants for the workflow application.
 * These constants define the available logging levels.
 */

export const LogLevel = {
  DEBUG: 'debug',
  INFO: 'info',
  WARNING: 'warning',
  ERROR: 'error',
} as const

export type LogLevelValue = (typeof LogLevel)[keyof typeof LogLevel]

export const isLogLevel = (value: string): value is LogLevelValue => {
  return Object.values(LogLevel).includes(value as LogLevelValue)
}

export const LOG_LEVEL_PRIORITY: Record<LogLevelValue, number> = {
  debug: 0,
  info: 1,
  warning: 2,
  error: 3,
}

export interface LogLevelConfig {
  icon: string
  colorClass: string
  bgClass: string
}

export const LOG_LEVEL_CONFIG: Record<string, LogLevelConfig> = {
  INFO: {
    icon: 'Info',
    colorClass: 'text-blue-500',
    bgClass: 'bg-blue-50',
  },
  WARNING: {
    icon: 'AlertTriangle',
    colorClass: 'text-yellow-500',
    bgClass: 'bg-yellow-50',
  },
  ERROR: {
    icon: 'AlertCircle',
    colorClass: 'text-red-500',
    bgClass: 'bg-red-50',
  },
  DEBUG: {
    icon: 'Info',
    colorClass: 'text-gray-500',
    bgClass: 'bg-gray-50',
  },
}
