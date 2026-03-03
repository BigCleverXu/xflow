import { useLogStore } from '@/stores/log'
import { useExecutionStore } from '@/stores/execution'
import { useFlowStore } from '@/stores/flow'
import type { NodeExecutionContext, NodeExecutionResult, ExecutorLogLevel } from '@/types/executor'
import { DataType } from '@/types/model/node'

export interface TypeConversionResult {
  value: any
  success: boolean
  originalType: string
  convertedType: string
  wasConverted: boolean
}

export const getNodeText = (context: NodeExecutionContext): string => {
  return context.nodeText || context.nodeId
}

export const createResult = (
  success: boolean,
  outputData: any,
  logs: Array<{ level: ExecutorLogLevel; message: string }> = [],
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

export const convertValueToType = (value: any, targetType: DataType, varName?: string): TypeConversionResult => {
  const originalType = value === null ? 'null' : value === undefined ? 'undefined' : Array.isArray(value) ? 'array' : typeof value

  if (value === undefined || value === null) {
    return {
      value,
      success: true,
      originalType,
      convertedType: originalType,
      wasConverted: false
    }
  }

  if (targetType === DataType.ANY) {
    return {
      value,
      success: true,
      originalType,
      convertedType: originalType,
      wasConverted: false
    }
  }

  if (targetType === DataType.STRING) {
    const convertedValue = String(value)
    return {
      value: convertedValue,
      success: true,
      originalType,
      convertedType: 'string',
      wasConverted: originalType !== 'string'
    }
  }

  if (targetType === DataType.NUMBER) {
    if (typeof value === 'number') {
      return {
        value,
        success: true,
        originalType,
        convertedType: 'number',
        wasConverted: false
      }
    }
    const num = Number(value)
    const success = !isNaN(num)
    return {
      value: success ? num : 0,
      success,
      originalType,
      convertedType: 'number',
      wasConverted: true
    }
  }

  if (targetType === DataType.BOOLEAN) {
    if (typeof value === 'boolean') {
      return {
        value,
        success: true,
        originalType,
        convertedType: 'boolean',
        wasConverted: false
      }
    }
    let convertedValue: boolean
    if (typeof value === 'string') {
      convertedValue = value === 'true'
    } else {
      convertedValue = Boolean(value)
    }
    return {
      value: convertedValue,
      success: true,
      originalType,
      convertedType: 'boolean',
      wasConverted: true
    }
  }

  if (targetType === DataType.OBJECT || targetType === DataType.ARRAY) {
    if (targetType === DataType.ARRAY && Array.isArray(value)) {
      return {
        value,
        success: true,
        originalType,
        convertedType: 'array',
        wasConverted: false
      }
    }
    if (targetType === DataType.OBJECT && typeof value === 'object' && !Array.isArray(value)) {
      return {
        value,
        success: true,
        originalType,
        convertedType: 'object',
        wasConverted: false
      }
    }
    if (typeof value === 'string') {
      try {
        const parsed = JSON.parse(value)
        return {
          value: parsed,
          success: true,
          originalType,
          convertedType: Array.isArray(parsed) ? 'array' : 'object',
          wasConverted: true
        }
      } catch {
        return {
          value,
          success: false,
          originalType,
          convertedType: targetType,
          wasConverted: false
        }
      }
    }
    return {
      value,
      success: false,
      originalType,
      convertedType: targetType,
      wasConverted: false
    }
  }

  return {
    value,
    success: true,
    originalType,
    convertedType: originalType,
    wasConverted: false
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
