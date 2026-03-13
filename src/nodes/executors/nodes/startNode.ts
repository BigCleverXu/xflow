import type { NodeExecutionContext, NodeExecutor } from '@/types/executor'
import { DataType } from '@/types/model/node'
import { getNodeText } from '@/nodes/executors/utils'

export const executeStartNode: NodeExecutor = async (context) => {
  const { inputVariables } = context.properties

  let outputData: any = {}

  if (
    inputVariables &&
    Array.isArray(inputVariables) &&
    inputVariables.length > 0
  ) {
    const missingRequired: string[] = []

    for (const variable of inputVariables) {
      if (
        variable.required &&
        (variable.value === undefined ||
          variable.value === null ||
          variable.value === '')
      ) {
        missingRequired.push(variable.name || variable.id)
      }
    }

    if (missingRequired.length > 0) {
      const errorMessage = `必填变量未填值: ${missingRequired.join(', ')}`
      return { success: false, outputData: {}, error: errorMessage }
    }

    for (const variable of inputVariables) {
      const varName = variable.name || variable.id
      if (variable.value !== undefined) {
        if (
          variable.type === DataType.OBJECT ||
          variable.type === DataType.ARRAY
        ) {
          try {
            outputData[varName] =
              typeof variable.value === 'string'
                ? JSON.parse(variable.value)
                : variable.value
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

  return { success: true, outputData }
}
