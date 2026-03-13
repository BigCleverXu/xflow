/**
 * Execution status constants for workflow nodes.
 * These constants define the possible states of node execution.
 */

export const ExecutionStatus = {
  STARTED: 'started',
  RUNNING: 'running',
  COMPLETED: 'completed',
  ERROR: 'error',
  SKIPPED: 'skipped',
} as const

export type ExecutionStatusValue =
  (typeof ExecutionStatus)[keyof typeof ExecutionStatus]

export const isExecutionStatus = (
  value: string,
): value is ExecutionStatusValue => {
  return Object.values(ExecutionStatus).includes(value as ExecutionStatusValue)
}
