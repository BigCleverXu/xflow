import type { NodeExecutionContext, NodeExecutionResult, NodeExecutor } from '@/types/executor'
import { DataType } from '@/types/model/node'
import { getLogStore, getExecutionStore, getFlowStore, getNodeText, createResult, getNestedValue, convertValueToType } from '@/nodes/executors/utils'
import { filterNodeIdFromInputData } from '@/utils/logFilterUtils'
import { toDate, toMillis } from '@/utils/dateUtils'

export const executeEndNode: NodeExecutor = async context => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const executionStore = getExecutionStore()
  const flowStore = getFlowStore()
  const { outputFormat = 'json', outputVariables } = context.properties
  const startTime = toDate()

  const getNodeLabel = (nodeId: string): string => {
    const node = flowStore.getNodeById(nodeId)
    if (node) {
      const nodeText = node.text
      const text = typeof nodeText === 'string' ? nodeText : nodeText?.value || ''
      return text ? `${text}(${nodeId})` : nodeId
    }
    return nodeId
  }

  const getOutputVariablesInputData = (): Array<Record<string, any>> => {
    const inputData: Array<Record<string, any>> = []

    if (outputVariables && Array.isArray(outputVariables)) {
      for (const variable of outputVariables) {
        const varName = variable.name || variable.id

        if (variable.isFixedValue) {
          inputData.push({ [varName]: { 固定值: variable.fixedValue } })
        } else if (variable.sourceNodeId) {
          const nodeLabel = getNodeLabel(variable.sourceNodeId)
          const fieldPath = variable.sourceFieldPath || '全部输出'

          const nodeOutput = executionStore.getNodeOutput(variable.sourceNodeId)
          let value: any = undefined
          if (nodeOutput !== undefined) {
            value = variable.sourceFieldPath ? getNestedValue(nodeOutput, variable.sourceFieldPath) : nodeOutput
          }

          const innerKey = `${nodeLabel}的${fieldPath}属性`
          inputData.push({ [varName]: { [innerKey]: value } })
        } else {
          const fieldPath = variable.sourceFieldPath || '全部输入'
          let value: any = undefined
          if (context.inputData !== undefined) {
            value = variable.sourceFieldPath ? getNestedValue(context.inputData, variable.sourceFieldPath) : context.inputData
          }
          inputData.push({ [varName]: { [fieldPath]: value } })
        }
      }
    }

    return inputData
  }

  let outputData: any = context.inputData
  const conversionLogs: Array<{ varName: string; result: any }> = []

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

      if (variable.type && value !== undefined && value !== null) {
        const conversionResult = convertValueToType(value, variable.type, varName)
        value = conversionResult.value

        if (conversionResult.wasConverted) {
          conversionLogs.push({
            varName,
            result: conversionResult
          })

          if (conversionResult.success) {
            const convMessage = `变量 "${varName}" 类型转换成功: ${conversionResult.originalType} -> ${conversionResult.convertedType}`
            logs.push({ level: 'info', message: convMessage })
            logStore.execution('INFO', convMessage, {
              nodeId: context.nodeId,
              varName,
              originalType: conversionResult.originalType,
              convertedType: conversionResult.convertedType,
              originalValue: conversionResult.originalValue,
              convertedValue: conversionResult.value
            })
          } else {
            const convMessage = `变量 "${varName}" 类型转换失败: 无法将 ${conversionResult.originalType} 转换为 ${variable.type}`
            logs.push({ level: 'warning', message: convMessage })
            logStore.execution('WARNING', convMessage, {
              nodeId: context.nodeId,
              varName,
              originalType: conversionResult.originalType,
              targetType: variable.type,
              value
            })
          }
        }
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

  const duration = toMillis() - toMillis(startTime)
  const nodeText = getNodeText(context)
  const variablesInputData = getOutputVariablesInputData()
  const rawActualInputData = variablesInputData.length > 0 ? variablesInputData : context.inputData
  const actualInputData = filterNodeIdFromInputData(rawActualInputData)
  const inputType = typeof actualInputData
  const outputType = typeof outputData

  const message = `结束节点 ${nodeText}: 执行成功`
  const details = {
    nodeId: context.nodeId,
    nodeType: context.nodeType,
    executionStatus: 'completed' as const,
    startTime: startTime.toISOString(),
    duration,
    inputData: actualInputData,
    outputData: outputData,
    inputType,
    outputType,
    outputFormat,
    outputVariables: outputVariables ? outputVariables.length : 0,
    traceId: context.traceId,
    typeConversions: conversionLogs.length > 0 ? conversionLogs : undefined
  }

  logs.push({ level: 'info', message })
  logStore.execution('INFO', message, details, duration)

  return createResult(true, outputData, logs)
}
