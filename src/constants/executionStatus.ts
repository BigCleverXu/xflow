import type { ExecutionStatus } from '@/types/api/index'

export interface ExecutionStatusConfig {
  variant: string
  class: string
  label: string
}

export const EXECUTION_STATUS_CONFIG: Record<
  ExecutionStatus,
  ExecutionStatusConfig
> = {
  pending: {
    variant: 'warning',
    class: 'bg-warning/10 text-warning border-warning/20',
    label: '待执行',
  },
  running: {
    variant: 'info',
    class: 'bg-primary/10 text-primary border-primary/20',
    label: '执行中',
  },
  completed: {
    variant: 'success',
    class: 'bg-success/10 text-success border-success/20',
    label: '已完成',
  },
  failed: {
    variant: 'error',
    class: 'bg-error/10 text-error border-error/20',
    label: '失败',
  },
  cancelled: {
    variant: 'secondary',
    class: 'bg-muted text-muted-foreground border-border',
    label: '已取消',
  },
} as const

export const getExecutionStatusConfig = (
  status: ExecutionStatus,
): ExecutionStatusConfig => {
  return EXECUTION_STATUS_CONFIG[status]
}

export const getExecutionStatusLabel = (status: ExecutionStatus): string => {
  return EXECUTION_STATUS_CONFIG[status].label
}
