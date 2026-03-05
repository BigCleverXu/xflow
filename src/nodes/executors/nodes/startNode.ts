import type { NodeExecutionContext, NodeExecutor, NodeExecutionResult } from '@/types/executor'
import { DataType } from '@/types/model/node'
import { getLogStore, getNodeText, createResult } from '@/nodes/executors/utils'
import { toDate, toMillis } from '@/utils/dateUtils'

export const executeStartNode: NodeExecutor = async context => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { inputVariables } = context.properties
  const startTime = toDate()

  let outputData: any = {}

  if (inputVariables && Array.isArray(inputVariables) && inputVariables.length > 0) {
    const missingRequired: string[] = []

    for (const variable of inputVariables) {
      if (variable.required && (variable.value === undefined || variable.value === null || variable.value === '')) {
        missingRequired.push(variable.name || variable.id)
      }
    }

    if (missingRequired.length > 0) {
      const errorMessage = `必填变量未填值: ${missingRequired.join(', ')}`
      logs.push({ level: 'error', message: errorMessage })
      logStore.execution('ERROR', errorMessage, { nodeId: context.nodeId, missingRequired, traceId: context.traceId })
      return createResult(false, {}, logs, errorMessage)
    }

    for (const variable of inputVariables) {
      const varName = variable.name || variable.id
      if (variable.value !== undefined) {
        if (variable.type === DataType.OBJECT || variable.type === DataType.ARRAY) {
          try {
            outputData[varName] = typeof variable.value === 'string' ? JSON.parse(variable.value) : variable.value
          } catch {
            outputData[varName] = variable.value
          }
        } else if (variable.type === DataType.NUMBER) {
          outputData[varName] = Number(variable.value)
        } else {
          outputData[varName] = variable.value
        }
      } else {
        outputData[varName] = undefined
      }
    }
  } else {
    const { data } = context.properties
    outputData = data
    if (typeof data === 'string' && data.trim()) {
      try {
        outputData = JSON.parse(data)
      } catch {
        outputData = data
      }
    }
  }

  const nodeText = getNodeText(context)
  const duration = toMillis() - toMillis(startTime)

  const message = `开始节点 ${nodeText}: 执行成功`
  const details = {
    nodeId: context.nodeId,
    nodeType: context.nodeType,
    executionStatus: 'completed' as const,
    startTime: startTime.toISOString(),
    duration,
    inputData: inputVariables,
    outputData: outputData,
    traceId: context.traceId
  }

  logs.push({ level: 'info', message })
  logStore.execution('INFO', message, details, duration)

  return createResult(true, outputData, logs)
}
