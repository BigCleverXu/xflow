import type { NodeExecutionContext, NodeExecutor } from '@/types/executor'
import { DataType } from '@/types/model/node'
import {
  getExecutionStore,
  getFlowStore,
  getNodeText,
  getNestedValue,
  convertValueToType,
} from '@/nodes/executors/utils'

export const executeEndNode: NodeExecutor = async (context) => {
  const executionStore = getExecutionStore()
  const flowStore = getFlowStore()
  const { outputFormat = 'json', outputVariables } = context.properties

  let outputData: any = context.inputData

  if (
    outputVariables &&
    Array.isArray(outputVariables) &&
    outputVariables.length > 0
  ) {
    outputData = {}

    for (const variable of outputVariables) {
      const varName = variable.name || variable.id
      let value: any = undefined

      if (variable.isFixedValue) {
        value = variable.fixedValue
        if (
          variable.type === DataType.OBJECT ||
          variable.type === DataType.ARRAY
        ) {
          try {
            value =
              typeof variable.fixedValue === 'string'
                ? JSON.parse(variable.fixedValue)
                : variable.fixedValue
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
          value = variable.sourceFieldPath
            ? getNestedValue(nodeOutput, variable.sourceFieldPath)
            : nodeOutput
        }
      } else {
        value = variable.sourceFieldPath
          ? getNestedValue(context.inputData, variable.sourceFieldPath)
          : context.inputData
      }

      if (variable.type && value !== undefined && value !== null) {
        const conversionResult = convertValueToType(
          value,
          variable.type,
          varName,
        )
        value = conversionResult.value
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

  return { success: true, outputData }
}
