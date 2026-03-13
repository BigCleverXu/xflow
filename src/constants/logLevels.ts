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
