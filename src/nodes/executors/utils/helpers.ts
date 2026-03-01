import { useLogStore } from '@/stores/log'
import { useExecutionStore } from '@/stores/execution'
import { useFlowStore } from '@/stores/flow'
import type { NodeExecutionContext, NodeExecutionResult, LogLevel } from '@/types/executor'

export const getNodeText = (context: NodeExecutionContext): string => {
  return context.nodeText || context.nodeId
}

export const createResult = (
  success: boolean,
  outputData: any,
  logs: Array<{ level: LogLevel; message: string }> = [],
  error?: string
): NodeExecutionResult => ({
  success,
  outputData,
  logs,
  error
})

export const getLogStore = () => {
  return useLogStore()
}

export const getExecutionStore = () => {
  return useExecutionStore()
}

export const getFlowStore = () => {
  return useFlowStore()
}

export const getNestedValue = (obj: any, path: string): any => {
  if (!path) return obj
  const keys = path.split('.')
  let result = obj
  for (const key of keys) {
    if (result === null || result === undefined) return undefined
    result = result[key]
  }
  return result
}

export const convertToType = (value: any, targetType: 'boolean' | 'number' | 'string'): any => {
  if (value === undefined || value === null) return value

  switch (targetType) {
    case 'boolean':
      if (typeof value === 'boolean') return value
      if (typeof value === 'string') {
        if (value === 'true') return true
        if (value === 'false') return false
      }
      return value
    case 'number':
      if (typeof value === 'number') return value
      if (typeof value === 'string') {
        const num = Number(value)
        if (!isNaN(num)) return num
      }
      return value
    case 'string':
      return String(value)
    default:
      return value
  }
}

export const getNodeLabel = (nodeId: string): string => {
  const flowStore = getFlowStore()
  const node = flowStore.getNodeById(nodeId)
  if (node) {
    const nodeText = node.text
    const text = typeof nodeText === 'string' ? nodeText : nodeText?.value || ''
    return text ? `${text}(${nodeId})` : nodeId
  }
  return nodeId
}
