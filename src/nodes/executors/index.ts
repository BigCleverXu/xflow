import { useLogStore } from '@/stores/log'
import { DataType, ConditionOperator, type ConditionRule, type LogicRelation, type SwitchRule, type SwitchConditionGroup, type SwitchRuleItem, isSwitchRule, isSwitchConditionGroup } from '@/types/model/node'
import { useExecutionStore } from '@/stores/execution'
import { useFlowStore } from '@/stores/flow'
import { formatConditionRulesToChinese } from './ruleFormatters'
import { formatSwitchRulesToChinese } from './ruleFormatters'

export interface NodeExecutionContext {
  nodeId: string
  nodeType: string
  nodeText: string
  properties: Record<string, any>
  inputData: any
  traceId?: string
}

export interface NodeExecutionResult {
  success: boolean
  outputData: any
  error?: string
  logs: Array<{
    level: 'info' | 'warning' | 'error' | 'debug'
    message: string
  }>
}

export type NodeExecutor = (context: NodeExecutionContext) => Promise<NodeExecutionResult>

const getNodeText = (context: NodeExecutionContext): string => {
  return context.nodeText || context.nodeId
}

const createResult = (success: boolean, outputData: any, logs: Array<{ level: 'info' | 'warning' | 'error' | 'debug'; message: string }> = [], error?: string): NodeExecutionResult => ({
  success,
  outputData,
  logs,
  error
})

const getLogStore = () => {
  return useLogStore()
}

const getExecutionStore = () => {
  return useExecutionStore()
}

const getFlowStore = () => {
  return useFlowStore()
}

const getNestedValue = (obj: any, path: string): any => {
  if (!path) return obj
  const keys = path.split('.')
  let result = obj
  for (const key of keys) {
    if (result === null || result === undefined) return undefined
    result = result[key]
  }
  return result
}

const convertToType = (value: any, targetType: 'boolean' | 'number' | 'string'): any => {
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

const compareValues = (sourceValue: any, targetValue: any, operator: ConditionOperator): boolean => {
  const sourceNum = Number(sourceValue)
  const targetNum = Number(targetValue)

  switch (operator) {
    case ConditionOperator.GT:
      return sourceNum > targetNum
    case ConditionOperator.LT:
      return sourceNum < targetNum
    case ConditionOperator.EQ:
      return sourceValue === targetValue
    case ConditionOperator.NE:
      return sourceValue !== targetValue
    case ConditionOperator.GTE:
      return sourceNum >= targetNum
    case ConditionOperator.LTE:
      return sourceNum <= targetNum
    case ConditionOperator.CONTAINS:
      if (typeof sourceValue === 'string' && typeof targetValue === 'string') {
        return sourceValue.includes(targetValue)
      }
      if (Array.isArray(sourceValue)) {
        return sourceValue.includes(targetValue)
      }
      return false
    case ConditionOperator.NOT_CONTAINS:
      if (typeof sourceValue === 'string' && typeof targetValue === 'string') {
        return !sourceValue.includes(targetValue)
      }
      if (Array.isArray(sourceValue)) {
        return !sourceValue.includes(targetValue)
      }
      return true
    case ConditionOperator.IS_EMPTY:
      if (sourceValue === null || sourceValue === undefined) {
        return true
      }
      if (typeof sourceValue === 'string' && sourceValue === '') {
        return true
      }
      if (Array.isArray(sourceValue) && sourceValue.length === 0) {
        return true
      }
      return false
    case ConditionOperator.IS_NOT_EMPTY:
      if (sourceValue === null || sourceValue === undefined) {
        return false
      }
      if (typeof sourceValue === 'string' && sourceValue === '') {
        return false
      }
      if (Array.isArray(sourceValue) && sourceValue.length === 0) {
        return false
      }
      return true
    default:
      return false
  }
}

const compareWithOperator = (sourceValue: any, targetValue: any, operator: ConditionOperator): { result: boolean; error?: string } => {
  const sourceNum = Number(sourceValue)
  const targetNum = Number(targetValue)

  switch (operator) {
    case ConditionOperator.EQ:
      return { result: sourceValue === targetValue }
    case ConditionOperator.NE:
      return { result: sourceValue !== targetValue }
    case ConditionOperator.GT:
      return { result: !isNaN(sourceNum) && !isNaN(targetNum) && sourceNum > targetNum }
    case ConditionOperator.LT:
      return { result: !isNaN(sourceNum) && !isNaN(targetNum) && sourceNum < targetNum }
    case ConditionOperator.GTE:
      return { result: !isNaN(sourceNum) && !isNaN(targetNum) && sourceNum >= targetNum }
    case ConditionOperator.LTE:
      return { result: !isNaN(sourceNum) && !isNaN(targetNum) && sourceNum <= targetNum }
    case ConditionOperator.CONTAINS:
      if (typeof sourceValue === 'string' && typeof targetValue === 'string') {
        return { result: sourceValue.includes(targetValue) }
      }
      if (Array.isArray(sourceValue)) {
        return { result: sourceValue.includes(targetValue) }
      }
      return { result: false }
    case ConditionOperator.NOT_CONTAINS:
      if (typeof sourceValue === 'string' && typeof targetValue === 'string') {
        return { result: !sourceValue.includes(targetValue) }
      }
      if (Array.isArray(sourceValue)) {
        return { result: !sourceValue.includes(targetValue) }
      }
      return { result: true }
    case ConditionOperator.IS_EMPTY:
      if (sourceValue === null || sourceValue === undefined) {
        return { result: true }
      }
      if (typeof sourceValue === 'string' && sourceValue === '') {
        return { result: true }
      }
      if (Array.isArray(sourceValue) && sourceValue.length === 0) {
        return { result: true }
      }
      return { result: false }
    case ConditionOperator.IS_NOT_EMPTY:
      if (sourceValue === null || sourceValue === undefined) {
        return { result: false }
      }
      if (typeof sourceValue === 'string' && sourceValue === '') {
        return { result: false }
      }
      if (Array.isArray(sourceValue) && sourceValue.length === 0) {
        return { result: false }
      }
      return { result: true }
    default:
      return { result: false }
  }
}

const evaluateConditionRule = (rule: ConditionRule, executionStore: ReturnType<typeof useExecutionStore>, inputData: any): { result: boolean; error?: string } => {
  let sourceValue: any
  let targetValue: any

  if (rule.sourceNodeId) {
    const nodeOutput = executionStore.getNodeOutput(rule.sourceNodeId)
    if (nodeOutput === undefined) {
      return { result: false, error: `无法获取节点 ${rule.sourceNodeId} 的输出` }
    }
    sourceValue = rule.sourceFieldPath ? getNestedValue(nodeOutput, rule.sourceFieldPath) : nodeOutput
  } else {
    sourceValue = inputData
  }

  if (rule.targetType === 'fixed') {
    targetValue = rule.fixedValue
    if (sourceValue !== undefined && sourceValue !== null && targetValue !== undefined) {
      const sourceType = typeof sourceValue
      if (sourceType === 'boolean' || sourceType === 'number' || sourceType === 'string') {
        targetValue = convertToType(targetValue, sourceType)
      }
    }
  } else if (rule.targetNodeId) {
    const nodeOutput = executionStore.getNodeOutput(rule.targetNodeId)
    if (nodeOutput === undefined) {
      return { result: false, error: `无法获取节点 ${rule.targetNodeId} 的输出` }
    }
    targetValue = rule.targetFieldPath ? getNestedValue(nodeOutput, rule.targetFieldPath) : nodeOutput
  }

  const result = compareValues(sourceValue, targetValue, rule.operator)
  return { result }
}

const getConditionRuleInputData = (rules: ConditionRule[], executionStore: ReturnType<typeof useExecutionStore>): Array<Record<string, any>> => {
  const inputData: Array<Record<string, any>> = []
  const flowStore = getFlowStore()

  const getNodeLabel = (nodeId: string): string => {
    const node = flowStore.getNodeById(nodeId)
    if (node) {
      const nodeText = node.text
      const text = typeof nodeText === 'string' ? nodeText : nodeText?.value || ''
      return text ? `${text}(${nodeId})` : nodeId
    }
    return nodeId
  }

  for (const rule of rules) {
    const ruleData: Record<string, any> = {}

    if (rule.sourceNodeId) {
      const fieldPath = rule.sourceFieldPath || '全部输出'
      const nodeLabel = getNodeLabel(rule.sourceNodeId)
      const nodeOutput = executionStore.getNodeOutput(rule.sourceNodeId)
      const sourceValue = nodeOutput !== undefined ? (rule.sourceFieldPath ? getNestedValue(nodeOutput, rule.sourceFieldPath) : nodeOutput) : undefined
      const key = `${nodeLabel}的${fieldPath}属性`
      ruleData[key] = sourceValue
    }

    if (rule.targetType === 'fixed') {
      ruleData['固定值'] = rule.fixedValue
    } else if (rule.targetNodeId) {
      const fieldPath = rule.targetFieldPath || '全部输出'
      const nodeLabel = getNodeLabel(rule.targetNodeId)
      const nodeOutput = executionStore.getNodeOutput(rule.targetNodeId)
      const targetValue = nodeOutput !== undefined ? (rule.targetFieldPath ? getNestedValue(nodeOutput, rule.targetFieldPath) : nodeOutput) : undefined
      const key = `${nodeLabel}的${fieldPath}属性`
      ruleData[key] = targetValue
    }

    if (Object.keys(ruleData).length > 0) {
      inputData.push(ruleData)
    }
  }

  return inputData
}

const getSwitchRuleInputData = (switchRules: SwitchRuleItem[], executionStore: ReturnType<typeof useExecutionStore>): Array<Record<string, any>> => {
  const inputData: Array<Record<string, any>> = []
  const flowStore = getFlowStore()

  const getNodeLabel = (nodeId: string): string => {
    const node = flowStore.getNodeById(nodeId)
    if (node) {
      const nodeText = node.text
      const text = typeof nodeText === 'string' ? nodeText : nodeText?.value || ''
      return text ? `${text}(${nodeId})` : nodeId
    }
    return nodeId
  }

  const processSwitchRule = (rule: SwitchRule): Record<string, any> => {
    const ruleData: Record<string, any> = {}

    if (rule.sourceNodeId) {
      const fieldPath = rule.sourceFieldPath || '全部输出'
      const nodeLabel = getNodeLabel(rule.sourceNodeId)
      const nodeOutput = executionStore.getNodeOutput(rule.sourceNodeId)
      const sourceValue = nodeOutput !== undefined ? (rule.sourceFieldPath ? getNestedValue(nodeOutput, rule.sourceFieldPath) : nodeOutput) : undefined
      const key = `${nodeLabel}的${fieldPath}属性`
      ruleData[key] = sourceValue
    }

    if (rule.targetType === 'fixed') {
      ruleData['固定值'] = rule.fixedValue
    } else if (rule.targetNodeId) {
      const fieldPath = rule.targetFieldPath || '全部输出'
      const nodeLabel = getNodeLabel(rule.targetNodeId)
      const nodeOutput = executionStore.getNodeOutput(rule.targetNodeId)
      const targetValue = nodeOutput !== undefined ? (rule.targetFieldPath ? getNestedValue(nodeOutput, rule.targetFieldPath) : nodeOutput) : undefined
      const key = `${nodeLabel}的${fieldPath}属性`
      ruleData[key] = targetValue
    }

    return ruleData
  }

  for (const ruleItem of switchRules) {
    if (isSwitchRule(ruleItem)) {
      const ruleData = processSwitchRule(ruleItem)
      if (Object.keys(ruleData).length > 0) {
        inputData.push(ruleData)
      }
    } else if (isSwitchConditionGroup(ruleItem)) {
      for (const rule of ruleItem.rules) {
        const ruleData = processSwitchRule(rule)
        if (Object.keys(ruleData).length > 0) {
          inputData.push(ruleData)
        }
      }
    }
  }

  return inputData
}

const evaluateSwitchRule = (rule: SwitchRule, executionStore: ReturnType<typeof useExecutionStore>, inputData: any): { result: boolean; error?: string } => {
  let sourceValue: any

  if (rule.sourceNodeId) {
    const nodeOutput = executionStore.getNodeOutput(rule.sourceNodeId)
    if (nodeOutput === undefined) {
      return { result: false, error: `无法获取节点 ${rule.sourceNodeId} 的输出` }
    }
    sourceValue = rule.sourceFieldPath ? getNestedValue(nodeOutput, rule.sourceFieldPath) : nodeOutput
  } else {
    sourceValue = inputData
    if (sourceValue && typeof sourceValue === 'object' && !Array.isArray(sourceValue)) {
      if ('payload' in sourceValue) {
        sourceValue = sourceValue.payload
      } else if ('data' in sourceValue) {
        sourceValue = sourceValue.data
      } else if ('value' in sourceValue) {
        sourceValue = sourceValue.value
      }
    }
  }

  let targetValue: any
  if (rule.targetType === 'fixed') {
    targetValue = rule.fixedValue
    if (sourceValue !== undefined && sourceValue !== null && targetValue !== undefined) {
      const sourceType = typeof sourceValue
      if (sourceType === 'boolean' || sourceType === 'number' || sourceType === 'string') {
        targetValue = convertToType(targetValue, sourceType)
      }
    }
  } else if (rule.targetNodeId) {
    const nodeOutput = executionStore.getNodeOutput(rule.targetNodeId)
    if (nodeOutput === undefined) {
      return { result: false, error: `无法获取节点 ${rule.targetNodeId} 的输出` }
    }
    targetValue = rule.targetFieldPath ? getNestedValue(nodeOutput, rule.targetFieldPath) : nodeOutput
  }

  return compareWithOperator(sourceValue, targetValue, rule.operator)
}

const evaluateConditionGroup = (group: SwitchConditionGroup, executionStore: ReturnType<typeof useExecutionStore>, inputData: any): { result: boolean; errors: string[] } => {
  const errors: string[] = []
  const results: boolean[] = []

  for (const rule of group.rules) {
    const evalResult = evaluateSwitchRule(rule, executionStore, inputData)
    if (evalResult.error) {
      errors.push(evalResult.error)
    }
    results.push(evalResult.result)
  }

  if (results.length === 0) {
    return { result: false, errors }
  }

  let finalResult: boolean
  if (group.logic === 'OR') {
    finalResult = results.some(r => r)
  } else {
    finalResult = results.every(r => r)
  }

  return { result: finalResult, errors }
}

export const executeStartNode: NodeExecutor = async context => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { inputVariables } = context.properties
  const startTime = new Date()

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
  const duration = new Date().getTime() - startTime.getTime()

  const message = `开始节点 ${nodeText}: 执行成功 (${duration}ms)`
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
  logStore.execution('INFO', message, details)

  return createResult(true, outputData, logs)
}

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

export const executeHttpRequestNode: NodeExecutor = async context => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const executionStore = getExecutionStore()
  const flowStore = getFlowStore()
  const { method = 'GET', url: rawUrl = 'http://localhost:1880/api', headers = '{}', timeout = 5000, bodyParams, headerParams } = context.properties
  const startTime = new Date()

  let requestBody = ''
  if (bodyParams && Array.isArray(bodyParams) && bodyParams.length > 0) {
    const paramsObj: Record<string, any> = {}
    for (const param of bodyParams) {
      if (param.key) {
        if (param.valueType === 'fixed') {
          paramsObj[param.key] = param.fixedValue || ''
        } else if (param.sourceNodeId) {
          const nodeOutput = executionStore.getNodeOutput(param.sourceNodeId)
          if (nodeOutput !== undefined) {
            paramsObj[param.key] = param.sourceFieldPath ? getNestedValue(nodeOutput, param.sourceFieldPath) : nodeOutput
          }
        }
      }
    }
    requestBody = JSON.stringify(paramsObj)
  }

  const getNodeLabel = (nodeId: string): string => {
    const node = flowStore.getNodeById(nodeId)
    if (node) {
      const nodeText = node.text
      const text = typeof nodeText === 'string' ? nodeText : nodeText?.value || ''
      return text ? `${text}(${nodeId})` : nodeId
    }
    return nodeId
  }

  const getUrlInputData = (): Array<Record<string, any>> => {
    const inputData: Array<Record<string, any>> = []
    const regex = /\{\{([^}]+)\}\}/g
    let match

    while ((match = regex.exec(rawUrl)) !== null) {
      const ref = match[1].trim()
      const [nodeId, ...propertyParts] = ref.split('.')
      const propertyPath = propertyParts.join('.')
      const nodeLabel = getNodeLabel(nodeId)
      const fieldPath = propertyPath || '全部输出'

      const nodeOutput = executionStore.getNodeOutput(nodeId)
      let value: any = undefined
      if (nodeOutput !== undefined) {
        value = propertyPath ? getNestedValue(nodeOutput, propertyPath) : nodeOutput
      }

      const innerKey = `${nodeLabel}的${fieldPath}属性`
      inputData.push({ URL: { [innerKey]: value } })
    }

    return inputData
  }

  const getHeadersInputData = (): Array<Record<string, any>> => {
    const inputData: Array<Record<string, any>> = []

    try {
      const parsedHeaders = JSON.parse(headers)
      if (parsedHeaders && typeof parsedHeaders === 'object') {
        for (const [key, value] of Object.entries(parsedHeaders)) {
          const regex = /\{\{([^}]+)\}\}/g
          const match = regex.exec(String(value))

          if (match) {
            const ref = match[1].trim()
            const [nodeId, ...propertyParts] = ref.split('.')
            const propertyPath = propertyParts.join('.')
            const nodeLabel = getNodeLabel(nodeId)
            const fieldPath = propertyPath || '全部输出'

            const nodeOutput = executionStore.getNodeOutput(nodeId)
            let actualValue: any = undefined
            if (nodeOutput !== undefined) {
              actualValue = propertyPath ? getNestedValue(nodeOutput, propertyPath) : nodeOutput
            }

            const outerKey = `请求头-${key}`
            const innerKey = `${nodeLabel}的${fieldPath}属性`
            inputData.push({ [outerKey]: { [innerKey]: actualValue } })
          } else {
            const outerKey = `请求头-${key}`
            inputData.push({ [outerKey]: { 固定值: value } })
          }
        }
      }
    } catch {}

    if (headerParams && Array.isArray(headerParams)) {
      for (const param of headerParams) {
        if (param.key) {
          if (param.valueType === 'fixed') {
            const outerKey = `请求头-${param.key}`
            inputData.push({ [outerKey]: { 固定值: param.fixedValue || '' } })
          } else if (param.sourceNodeId) {
            const nodeLabel = getNodeLabel(param.sourceNodeId)
            const fieldPath = param.sourceFieldPath || '全部输出'

            const nodeOutput = executionStore.getNodeOutput(param.sourceNodeId)
            let actualValue: any = undefined
            if (nodeOutput !== undefined) {
              actualValue = param.sourceFieldPath ? getNestedValue(nodeOutput, param.sourceFieldPath) : nodeOutput
            }

            const outerKey = `请求头-${param.key}`
            const innerKey = `${nodeLabel}的${fieldPath}属性`
            inputData.push({ [outerKey]: { [innerKey]: actualValue } })
          }
        }
      }
    }

    return inputData
  }

  const getBodyParamsInputData = (): Array<Record<string, any>> => {
    const inputData: Array<Record<string, any>> = []

    if (bodyParams && Array.isArray(bodyParams)) {
      for (const param of bodyParams) {
        if (param.key) {
          if (param.valueType === 'fixed') {
            const outerKey = `请求体-${param.key}`
            inputData.push({ [outerKey]: { 固定值: param.fixedValue || '' } })
          } else if (param.sourceNodeId) {
            const nodeLabel = getNodeLabel(param.sourceNodeId)
            const fieldPath = param.sourceFieldPath || '全部输出'

            const nodeOutput = executionStore.getNodeOutput(param.sourceNodeId)
            let actualValue: any = undefined
            if (nodeOutput !== undefined) {
              actualValue = param.sourceFieldPath ? getNestedValue(nodeOutput, param.sourceFieldPath) : nodeOutput
            }

            const outerKey = `请求体-${param.key}`
            const innerKey = `${nodeLabel}的${fieldPath}属性`
            inputData.push({ [outerKey]: { [innerKey]: actualValue } })
          }
        }
      }
    }

    return inputData
  }

  const resolveVariableReferences = (template: string): string => {
    const regex = /\{\{([^}]+)\}\}/g
    return template.replace(regex, (match, ref) => {
      const [nodeId, ...propertyParts] = ref.trim().split('.')
      const propertyPath = propertyParts.join('.')

      const nodeOutput = executionStore.getNodeOutput(nodeId)
      if (nodeOutput === undefined) {
        logs.push({ level: 'warning', message: `无法解析变量引用 ${match}: 节点 ${nodeId} 的输出不存在` })
        return match
      }

      if (propertyPath) {
        const value = getNestedValue(nodeOutput, propertyPath)
        if (value === undefined) {
          logs.push({ level: 'warning', message: `无法解析变量引用 ${match}: 属性 ${propertyPath} 不存在` })
          return match
        }
        return String(value)
      }

      return String(nodeOutput)
    })
  }

  const url = resolveVariableReferences(rawUrl)
  const urlInputData = getUrlInputData()
  const headersInputData = getHeadersInputData()
  const bodyParamsInputData = getBodyParamsInputData()
  const allInputData = [...urlInputData, ...headersInputData, ...bodyParamsInputData]

  let parsedHeaders: Record<string, string> = {}
  let resolvedHeaders: Record<string, string> = {}
  try {
    try {
      parsedHeaders = JSON.parse(headers)
    } catch {
      parsedHeaders = {}
    }

    resolvedHeaders = {}
    for (const [key, value] of Object.entries(parsedHeaders)) {
      resolvedHeaders[key] = resolveVariableReferences(value)
    }

    if (headerParams && Array.isArray(headerParams) && headerParams.length > 0) {
      for (const param of headerParams) {
        if (param.key) {
          if (param.valueType === 'fixed') {
            resolvedHeaders[param.key] = param.fixedValue || ''
          } else if (param.sourceNodeId) {
            const nodeOutput = executionStore.getNodeOutput(param.sourceNodeId)
            if (nodeOutput !== undefined) {
              resolvedHeaders[param.key] = param.sourceFieldPath ? getNestedValue(nodeOutput, param.sourceFieldPath) : nodeOutput
            }
          }
        }
      }
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeout)

    const fetchOptions: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...resolvedHeaders
      },
      signal: controller.signal
    }

    if (['POST', 'PUT', 'PATCH'].includes(method) && requestBody) {
      fetchOptions.body = requestBody
    }

    const response = await fetch(url, fetchOptions)
    const responseText = await response.text()
    let responseData: any
    try {
      responseData = JSON.parse(responseText)
    } catch {
      responseData = responseText
    }

    const headersObj: Record<string, string> = {}
    response.headers.forEach((value, key) => {
      headersObj[key] = value
    })

    const duration = new Date().getTime() - startTime.getTime()
    const result = {
      status: response.status,
      headers: JSON.stringify(headersObj),
      data: typeof responseData === 'string' ? responseData : JSON.stringify(responseData),
      duration
    }

    clearTimeout(timeoutId)

    const nodeText = getNodeText(context)
    const inputType = typeof context.inputData
    const outputType = typeof result
    const executionStatus: 'completed' | 'error' = response.ok ? 'completed' : 'error'

    const message = `HTTP请求节点 ${nodeText}: ${response.status} ${response.statusText} (${duration}ms) | ${method} ${url}`
    const details = {
      nodeId: context.nodeId,
      nodeType: context.nodeType,
      executionStatus,
      startTime: startTime.toISOString(),
      duration,
      inputData: allInputData.length > 0 ? allInputData : context.inputData,
      outputData: result,
      inputType,
      outputType,
      request: {
        method,
        url,
        headers: resolvedHeaders,
        body: requestBody || undefined,
        bodyParams: bodyParams && Array.isArray(bodyParams) && bodyParams.length > 0 ? bodyParams : undefined
      },
      response: {
        status: response.status,
        statusText: response.statusText,
        headers: headersObj,
        data: responseData
      },
      traceId: context.traceId
    }

    if (response.ok) {
      logs.push({ level: 'info', message })
      logStore.execution('INFO', message, details)
    } else {
      logs.push({ level: 'error', message })
      logStore.execution('ERROR', message, details)
    }

    return createResult(response.ok, result, logs)
  } catch (error) {
    const duration = new Date().getTime() - startTime.getTime()
    const nodeText = getNodeText(context)
    const inputType = typeof context.inputData
    const errorMessage = String(error instanceof Error ? error.message : error)

    const message = `HTTP请求节点 ${nodeText}: 请求失败 (${duration}ms) | ${method} ${url} | 错误: ${errorMessage}`
    const details = {
      nodeId: context.nodeId,
      nodeType: context.nodeType,
      executionStatus: 'error' as const,
      startTime: startTime.toISOString(),
      duration,
      inputData: allInputData.length > 0 ? allInputData : context.inputData,
      outputData: { error: errorMessage },
      inputType,
      outputType: 'object',
      request: {
        method,
        url,
        headers: resolvedHeaders,
        body: requestBody || undefined,
        bodyParams: bodyParams && Array.isArray(bodyParams) && bodyParams.length > 0 ? bodyParams : undefined
      },
      traceId: context.traceId
    }

    logs.push({ level: 'error', message })
    logStore.execution('ERROR', message, details)

    return createResult(false, undefined, logs, errorMessage)
  }

  return createResult(true, context.inputData, logs)
}

export const executeConditionNode: NodeExecutor = async context => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const executionStore = getExecutionStore()
  const { condition = 'msg.payload', conditionRules, trueOutput, falseOutput } = context.properties
  const startTime = new Date()

  let result: boolean
  let executionStatus: 'completed' | 'error' = 'completed'
  let errorMessage: string | undefined
  let conditionDescription: string = condition

  try {
    if (conditionRules && Array.isArray(conditionRules) && conditionRules.length > 0) {
      conditionDescription = `${conditionRules.length} 条规则`

      const ruleResults: Array<{
        ruleIndex: number
        ruleId: string
        logicRelation?: LogicRelation
        ruleResult: boolean
        accumulatedResult: boolean
        error?: string
      }> = []

      let accumulatedResult: boolean | null = null

      for (let i = 0; i < conditionRules.length; i++) {
        const rule = conditionRules[i] as ConditionRule
        const evalResult = evaluateConditionRule(rule, executionStore, context.inputData)

        if (evalResult.error) {
          logs.push({ level: 'warning', message: evalResult.error })
        }

        const ruleResult = evalResult.result
        const logicRelation = rule.logicRelation

        if (i === 0 || accumulatedResult === null) {
          accumulatedResult = ruleResult
        } else {
          if (logicRelation === 'OR') {
            accumulatedResult = accumulatedResult || ruleResult
          } else {
            accumulatedResult = accumulatedResult && ruleResult
          }
        }

        ruleResults.push({
          ruleIndex: i + 1,
          ruleId: rule.id,
          logicRelation: logicRelation,
          ruleResult: ruleResult,
          accumulatedResult: accumulatedResult
        })
      }

      result = accumulatedResult ?? false

      const evaluationSteps = ruleResults
        .map(r => {
          const logicPrefix = r.ruleIndex === 1 ? '' : `${r.logicRelation || 'AND'} `
          return `[规则${r.ruleIndex}: ${logicPrefix}结果=${r.ruleResult}, 累积=${r.accumulatedResult}]`
        })
        .join(' ')

      logs.push({
        level: 'debug',
        message: `条件规则左结合评估: ${evaluationSteps} => 最终结果=${result}`
      })

      const detailedSteps = ruleResults.map(r => ({
        规则序号: r.ruleIndex,
        逻辑关系: r.ruleIndex === 1 ? '起始' : r.logicRelation || 'AND',
        规则结果: r.ruleResult,
        累积结果: r.accumulatedResult
      }))

      logStore.execution('DEBUG', '条件规则评估详情', {
        nodeId: context.nodeId,
        evaluationSteps: detailedSteps,
        finalResult: result,
        traceId: context.traceId
      })
    } else {
      conditionDescription = condition
      const msg = {
        payload: context.inputData
      }
      const evalCondition = condition.replace(/msg\.payload/g, 'msg.payload')
      const func = new Function('msg', `return ${evalCondition}`)
      result = Boolean(func(msg))
    }
  } catch (error) {
    executionStatus = 'error'
    errorMessage = String(error instanceof Error ? error.message : error)
    const duration = new Date().getTime() - startTime.getTime()
    const nodeText = getNodeText(context)
    const inputType = typeof context.inputData

    const message = `条件判断节点 ${nodeText}: 执行错误 (${duration}ms) | 条件: "${conditionDescription || condition}" | 错误: ${errorMessage} | 入参类型: ${inputType}`
    const details = {
      nodeId: context.nodeId,
      nodeType: context.nodeType,
      executionStatus,
      startTime: startTime.toISOString(),
      duration,
      inputData: context.inputData,
      outputData: context.inputData,
      inputType,
      outputType: typeof context.inputData,
      config: {
        condition,
        conditionRules,
        trueOutput,
        falseOutput
      },
      error: errorMessage,
      traceId: context.traceId
    }

    logs.push({ level: 'error', message })
    logStore.execution('ERROR', message, details)

    return createResult(false, context.inputData, logs, message)
  }

  const duration = new Date().getTime() - startTime.getTime()
  const nodeText = getNodeText(context)
  const inputType = typeof context.inputData
  const outputType = 'object'

  const flowStore = getFlowStore()
  const getNodeLabel = (nodeId: string): string => {
    const node = flowStore.getNodeById(nodeId)
    if (node) {
      const nodeText = node.text
      const text = typeof nodeText === 'string' ? nodeText : nodeText?.value || ''
      return text || nodeId
    }
    return nodeId
  }

  const chineseRuleDescriptions = conditionRules && Array.isArray(conditionRules) && conditionRules.length > 0
    ? formatConditionRulesToChinese(conditionRules as ConditionRule[], getNodeLabel)
    : []

  const ruleInputData = conditionRules && Array.isArray(conditionRules) && conditionRules.length > 0 ? getConditionRuleInputData(conditionRules as ConditionRule[], executionStore) : context.inputData

  const outputPort = result ? 'true' : 'false'
  const portMessage = result ? '输出到 true 端口' : '输出到 false 端口'
  const message = `条件判断节点 ${nodeText}: 执行成功 (${duration}ms) | ${portMessage}`
  const details = {
    nodeId: context.nodeId,
    nodeType: context.nodeType,
    executionStatus,
    startTime: startTime.toISOString(),
    duration,
    inputData: ruleInputData,
    outputData: { condition: conditionDescription || condition, result, outputPort, payload: context.inputData },
    inputType,
    outputType,
    config: {
      condition,
      conditionRules,
      trueOutput,
      falseOutput
    },
    result,
    outputPort,
    conditionRuleDescriptions: chineseRuleDescriptions,
    traceId: context.traceId
  }

  logs.push({ level: 'info', message })
  logStore.execution('INFO', message, details)

  return createResult(true, { condition: conditionDescription || condition, result, outputPort, payload: context.inputData }, logs)
}

export const executeSwitchNode: NodeExecutor = async context => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const executionStore = getExecutionStore()
  const { switchRules = [], switchRulesLogic = 'OR' } = context.properties
  const startTime = new Date()

  if (!switchRules || switchRules.length === 0) {
    const duration = new Date().getTime() - startTime.getTime()
    const nodeText = getNodeText(context)
    const message = `开关节点 ${nodeText}: 无规则配置 (${duration}ms)`
    logs.push({ level: 'warning', message })
    logStore.execution('WARNING', message, { nodeId: context.nodeId, nodeType: context.nodeType, traceId: context.traceId })

    return createResult(
      true,
      {
        matchedIndex: -1,
        matchedLabel: '默认',
        payload: context.inputData
      },
      logs
    )
  }

  const allErrors: string[] = []
  const ruleResults: Array<{ index: number; result: boolean; label: string }> = []

  for (let i = 0; i < switchRules.length; i++) {
    const ruleItem = switchRules[i] as SwitchRuleItem

    if (isSwitchRule(ruleItem)) {
      const evalResult = evaluateSwitchRule(ruleItem, executionStore, context.inputData)
      if (evalResult.error) {
        allErrors.push(evalResult.error)
        logs.push({ level: 'warning', message: `规则 ${i + 1} (${ruleItem.label}): ${evalResult.error}` })
      }
      ruleResults.push({ index: i, result: evalResult.result, label: ruleItem.label })
      logs.push({ level: 'debug', message: `规则 ${i + 1} (${ruleItem.label}): ${evalResult.result ? '匹配' : '未匹配'}` })
    } else if (isSwitchConditionGroup(ruleItem)) {
      const groupResult = evaluateConditionGroup(ruleItem, executionStore, context.inputData)
      allErrors.push(...groupResult.errors)
      groupResult.errors.forEach(err => {
        logs.push({ level: 'warning', message: `条件组 ${i + 1}: ${err}` })
      })
      const groupLabel = ruleItem.label || ruleItem.id
      ruleResults.push({ index: i, result: groupResult.result, label: groupLabel })
      logs.push({ level: 'debug', message: `条件组 ${i + 1}: ${groupResult.result ? '匹配' : '未匹配'}` })
    }
  }

  let matchedIndex: number = -1
  let matchedLabel: string = '默认'

  if (switchRulesLogic === 'AND') {
    const allMatched = ruleResults.every(r => r.result)
    if (allMatched && ruleResults.length > 0) {
      matchedIndex = ruleResults[0].index
      matchedLabel = ruleResults[0].label
      logs.push({ level: 'debug', message: `AND 逻辑: 所有规则都匹配，输出到第一个规则端口` })
    } else {
      logs.push({ level: 'debug', message: `AND 逻辑: 不是所有规则都匹配，使用默认输出` })
    }
  } else {
    const firstMatched = ruleResults.find(r => r.result)
    if (firstMatched) {
      matchedIndex = firstMatched.index
      matchedLabel = firstMatched.label
      logs.push({ level: 'debug', message: `OR 逻辑: 找到匹配规则，输出到对应端口` })
    } else {
      logs.push({ level: 'debug', message: `OR 逻辑: 无匹配规则，使用默认输出` })
    }
  }

  const duration = new Date().getTime() - startTime.getTime()
  const nodeText = getNodeText(context)
  const inputType = typeof context.inputData

  const outputData = {
    matchedIndex,
    matchedLabel,
    matchedPath: matchedLabel || '默认',
    payload: context.inputData
  }

  const ruleInputData = switchRules && Array.isArray(switchRules) && switchRules.length > 0 ? getSwitchRuleInputData(switchRules as SwitchRuleItem[], executionStore) : context.inputData

  const flowStore = getFlowStore()
  const getNodeLabel = (nodeId: string): string => {
    const node = flowStore.getNodeById(nodeId)
    if (node) {
      const nodeText = node.text
      const text = typeof nodeText === 'string' ? nodeText : nodeText?.value || ''
      return text || nodeId
    }
    return nodeId
  }

  const chineseRuleDescriptions = switchRules && Array.isArray(switchRules) && switchRules.length > 0
    ? formatSwitchRulesToChinese(switchRules as SwitchRuleItem[], getNodeLabel)
    : []

  const matchedPathDisplay = matchedLabel ? `[${matchedLabel}]` : '无'
  const message = `开关节点 ${nodeText}: 执行成功 (${duration}ms) | 逻辑: ${switchRulesLogic} | 匹配: ${matchedPathDisplay}`
  const details = {
    nodeId: context.nodeId,
    nodeType: context.nodeType,
    executionStatus: 'completed' as const,
    startTime: startTime.toISOString(),
    duration,
    inputData: ruleInputData,
    outputData,
    inputType,
    outputType: 'object',
    config: {
      rulesCount: switchRules.length,
      switchRulesLogic
    },
    matchedIndex,
    matchedLabel,
    conditionRuleDescriptions: chineseRuleDescriptions,
    errors: allErrors.length > 0 ? allErrors : undefined,
    traceId: context.traceId
  }

  logs.push({ level: 'info', message })
  logStore.execution('INFO', message, details)

  return createResult(true, outputData, logs)
}

export const executeDelayNode: NodeExecutor = async context => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { timeout = 1000, units = 'milliseconds' } = context.properties
  const startTime = new Date()

  let delayMs: number
  let unitLabel: string

  switch (units) {
    case 'seconds':
      delayMs = timeout * 1000
      unitLabel = '秒'
      break
    case 'minutes':
      delayMs = timeout * 60000
      unitLabel = '分钟'
      break
    case 'milliseconds':
    default:
      delayMs = timeout
      unitLabel = '毫秒'
  }

  await new Promise(resolve => setTimeout(resolve, delayMs))

  const duration = new Date().getTime() - startTime.getTime()
  const nodeText = getNodeText(context)
  const inputType = typeof context.inputData
  const outputType = typeof context.inputData

  const message = `延迟节点 ${nodeText}: 执行成功 (${duration}ms) | 延迟时间: ${timeout}${unitLabel} (${delayMs}ms)`
  const details = {
    nodeId: context.nodeId,
    nodeType: context.nodeType,
    executionStatus: 'completed' as const,
    startTime: startTime.toISOString(),
    duration,
    inputData: context.inputData,
    outputData: context.inputData,
    inputType,
    outputType,
    config: {
      timeout,
      units,
      delayMs
    },
    traceId: context.traceId
  }

  logs.push({ level: 'info', message })
  logStore.execution('INFO', message, details)

  return createResult(true, context.inputData, logs)
}

const nodeExecutors: Map<string, NodeExecutor> = new Map([
  ['start-node', executeStartNode],
  ['end-node', executeEndNode],
  ['http-request', executeHttpRequestNode],
  ['condition-logic', executeConditionNode],
  ['switch-logic', executeSwitchNode],
  ['delay-logic', executeDelayNode]
])

export const executeNode = async (context: NodeExecutionContext): Promise<NodeExecutionResult> => {
  const executor = nodeExecutors.get(context.nodeType)

  if (!executor) {
    const logs: NodeExecutionResult['logs'] = []
    const logStore = getLogStore()
    const warningMessage = `未知节点类型: ${context.nodeType}`
    logs.push({ level: 'warning', message: warningMessage })
    logStore.execution('WARNING', warningMessage, { nodeId: context.nodeId, nodeType: context.nodeType, traceId: context.traceId })

    return createResult(true, context.inputData, logs)
  }

  try {
    return await executor(context)
  } catch (error) {
    const logs: NodeExecutionResult['logs'] = []
    const logStore = getLogStore()
    const errorMessage = `节点执行失败: ${error instanceof Error ? error.message : String(error)}`
    const nodeText = getNodeText(context)

    const details = {
      nodeId: context.nodeId,
      nodeType: context.nodeType,
      nodeText,
      inputData: context.inputData,
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined,
      traceId: context.traceId
    }

    logs.push({ level: 'error', message: errorMessage })
    logStore.execution('ERROR', `节点 ${nodeText} 执行异常: ${errorMessage}`, details)

    return createResult(false, context.inputData, logs, errorMessage)
  }
}

export { nodeExecutors }
