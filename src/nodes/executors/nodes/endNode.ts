import type { NodeExecutionContext, NodeExecutionResult, NodeExecutor } from '@/types/executor'
import { DataType } from '@/types/model/node'
import { getLogStore, getExecutionStore, getNodeText, createResult, getNestedValue } from '../utils'

export const executeEndNode: NodeExecutor = async context => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const executionStore = getExecutionStore()
  const { outputFormat = 'json', outputVariables } = context.properties
  const startTime = new Date()

  let outputData: any = context.inputData

  if (outputVariables && Array.isArray(outputVariables) && outputVariables.length > 0) {
    outputData = {}

    for (const variable of outputVariables) {
      const varName = variable.name || variable.id
      let value: any = undefined

      if (variable.isFixedValue) {
        value = variable.fixedValue
        if (variable.type === DataType.OBJECT || variable.type === DataType.ARRAY) {
          try {
            value = typeof variable.fixedValue === 'string' ? JSON.parse(variable.fixedValue) : variable.fixedValue
          } catch {
            value = variable.fixedValue
          }
        } else if (variable.type === DataType.NUMBER) {
          value = Number(variable.fixedValue)
        } else if (variable.type === DataType.BOOLEAN) {
          value = variable.fixedValue === 'true' || variable.fixedValue === true
        }
      } else if (variable.sourceNodeId) {
        const nodeOutput = executionStore.getNodeOutput(variable.sourceNodeId)
        if (nodeOutput !== undefined) {
          value = variable.sourceFieldPath ? getNestedValue(nodeOutput, variable.sourceFieldPath) : nodeOutput
        }
      } else {
        value = variable.sourceFieldPath ? getNestedValue(context.inputData, variable.sourceFieldPath) : context.inputData
      }

      outputData[varName] = value
    }
  }

  let output: string
  if (outputData !== undefined) {
    if (outputFormat === 'text') {
      output = String(outputData)
    } else {
      try {
        output = JSON.stringify(outputData, null, 2)
      } catch {
        output = String(outputData)
      }
    }
  }

  const duration = new Date().getTime() - startTime.getTime()
  const nodeText = getNodeText(context)
  const inputType = typeof context.inputData
  const outputType = typeof outputData

  const message = `结束节点 ${nodeText}: 执行成功 (${duration}ms)`
  const details = {
    nodeId: context.nodeId,
    nodeType: context.nodeType,
    executionStatus: 'completed' as const,
    startTime: startTime.toISOString(),
    duration,
    inputData: context.inputData,
    outputData: outputData,
    inputType,
    outputType,
    outputFormat,
    outputVariables: outputVariables ? outputVariables.length : 0,
    traceId: context.traceId
  }

  logs.push({ level: 'info', message })
  logStore.execution('INFO', message, details)

  return createResult(true, outputData, logs)
}
