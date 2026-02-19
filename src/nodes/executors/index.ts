import { useLogStore } from '@/stores/log'
import { DataType, ConditionOperator, type ConditionRule, type LogicRelation, SwitchOperator, type SwitchRule, type SwitchConditionGroup, type SwitchRuleItem, isSwitchRule, isSwitchConditionGroup } from '@/types/model/node'
import { useExecutionStore } from '@/stores/execution'

export interface NodeExecutionContext {
  nodeId: string
  nodeType: string
  nodeText: string
  properties: Record<string, any>
  inputData: any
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

const compareValues = (sourceValue: any, targetValue: any, operator: ConditionOperator): boolean => {
  const sourceNum = Number(sourceValue)
  const targetNum = Number(targetValue)
  
  switch (operator) {
    case ConditionOperator.GT:
      return sourceNum > targetNum
    case ConditionOperator.LT:
      return sourceNum < targetNum
    case ConditionOperator.EQ:
      return sourceValue == targetValue
    case ConditionOperator.NE:
      return sourceValue != targetValue
    case ConditionOperator.GTE:
      return sourceNum >= targetNum
    case ConditionOperator.LTE:
      return sourceNum <= targetNum
    default:
      return false
  }
}

const compareWithOperator = (sourceValue: any, targetValue: any, operator: SwitchOperator): { result: boolean; error?: string } => {
  const sourceNum = Number(sourceValue)
  const targetNum = Number(targetValue)
  
  switch (operator) {
    case SwitchOperator.EQ:
      return { result: sourceValue == targetValue }
    case SwitchOperator.NE:
      return { result: sourceValue != targetValue }
    case SwitchOperator.GT:
      return { result: !isNaN(sourceNum) && !isNaN(targetNum) && sourceNum > targetNum }
    case SwitchOperator.LT:
      return { result: !isNaN(sourceNum) && !isNaN(targetNum) && sourceNum < targetNum }
    case SwitchOperator.GTE:
      return { result: !isNaN(sourceNum) && !isNaN(targetNum) && sourceNum >= targetNum }
    case SwitchOperator.LTE:
      return { result: !isNaN(sourceNum) && !isNaN(targetNum) && sourceNum <= targetNum }
    case SwitchOperator.CONTAINS:
      if (typeof sourceValue === 'string' && typeof targetValue === 'string') {
        return { result: sourceValue.includes(targetValue) }
      }
      if (Array.isArray(sourceValue)) {
        return { result: sourceValue.includes(targetValue) }
      }
      return { result: false }
    case SwitchOperator.NOT_CONTAINS:
      if (typeof sourceValue === 'string' && typeof targetValue === 'string') {
        return { result: !sourceValue.includes(targetValue) }
      }
      if (Array.isArray(sourceValue)) {
        return { result: !sourceValue.includes(targetValue) }
      }
      return { result: true }
    case SwitchOperator.IS_EMPTY:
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
    case SwitchOperator.IS_NOT_EMPTY:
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
    case SwitchOperator.REGEX:
      try {
        const regex = new RegExp(String(targetValue))
        return { result: regex.test(String(sourceValue)) }
      } catch (error) {
        return { result: false, error: `无效的正则表达式: ${targetValue}` }
      }
    default:
      return { result: false }
  }
}

const evaluateConditionRule = (
  rule: ConditionRule,
  executionStore: ReturnType<typeof useExecutionStore>,
  inputData: any
): { result: boolean; error?: string } => {
  let sourceValue: any
  let targetValue: any
  
  if (rule.sourceNodeId) {
    const nodeOutput = executionStore.getNodeOutput(rule.sourceNodeId)
    if (nodeOutput === undefined) {
      return { result: false, error: `无法获取节点 ${rule.sourceNodeId} 的输出` }
    }
    sourceValue = rule.sourceFieldPath 
      ? getNestedValue(nodeOutput, rule.sourceFieldPath)
      : nodeOutput
  } else {
    sourceValue = inputData
  }
  
  if (rule.targetType === 'fixed') {
    targetValue = rule.fixedValue
    if (typeof targetValue === 'string' && !isNaN(Number(targetValue))) {
      targetValue = Number(targetValue)
    }
  } else if (rule.targetNodeId) {
    const nodeOutput = executionStore.getNodeOutput(rule.targetNodeId)
    if (nodeOutput === undefined) {
      return { result: false, error: `无法获取节点 ${rule.targetNodeId} 的输出` }
    }
    targetValue = rule.targetFieldPath
      ? getNestedValue(nodeOutput, rule.targetFieldPath)
      : nodeOutput
  }
  
  const result = compareValues(sourceValue, targetValue, rule.operator)
  return { result }
}

const evaluateSwitchRule = (
  rule: SwitchRule,
  executionStore: ReturnType<typeof useExecutionStore>,
  inputData: any
): { result: boolean; error?: string } => {
  let sourceValue: any
  
  if (rule.sourceNodeId) {
    const nodeOutput = executionStore.getNodeOutput(rule.sourceNodeId)
    if (nodeOutput === undefined) {
      return { result: false, error: `无法获取节点 ${rule.sourceNodeId} 的输出` }
    }
    sourceValue = rule.sourceFieldPath 
      ? getNestedValue(nodeOutput, rule.sourceFieldPath)
      : nodeOutput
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
  } else if (rule.targetNodeId) {
    const nodeOutput = executionStore.getNodeOutput(rule.targetNodeId)
    if (nodeOutput === undefined) {
      return { result: false, error: `无法获取节点 ${rule.targetNodeId} 的输出` }
    }
    targetValue = rule.targetFieldPath
      ? getNestedValue(nodeOutput, rule.targetFieldPath)
      : nodeOutput
  }
  
  return compareWithOperator(sourceValue, targetValue, rule.operator)
}

const evaluateConditionGroup = (
  group: SwitchConditionGroup,
  executionStore: ReturnType<typeof useExecutionStore>,
  inputData: any,
  depth: number = 0
): { result: boolean; errors: string[] } => {
  const errors: string[] = []
  
  if (depth > 3) {
    errors.push('条件组嵌套深度超过最大限制 (3层)')
    return { result: false, errors }
  }
  
  if (!group.enabled) {
    return { result: false, errors: [] }
  }
  
  const results: boolean[] = []
  
  for (const rule of group.rules) {
    if (!rule.enabled) {
      continue
    }
    const evalResult = evaluateSwitchRule(rule, executionStore, inputData)
    if (evalResult.error) {
      errors.push(evalResult.error)
    }
    results.push(evalResult.result)
  }
  
  for (const subGroup of group.groups) {
    const groupResult = evaluateConditionGroup(subGroup, executionStore, inputData, depth + 1)
    errors.push(...groupResult.errors)
    results.push(groupResult.result)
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

  // 根据 inputVariables 构建输出数据
  let outputData: any = {}

  if (inputVariables && Array.isArray(inputVariables) && inputVariables.length > 0) {
    // 验证必填变量
    const missingRequired: string[] = []

    for (const variable of inputVariables) {
      if (variable.required && (variable.value === undefined || variable.value === null || variable.value === '')) {
        missingRequired.push(variable.name || variable.id)
      }
    }

    if (missingRequired.length > 0) {
      const errorMessage = `必填变量未填值: ${missingRequired.join(', ')}`
      logs.push({ level: 'error', message: errorMessage })
      logStore.error(errorMessage, { nodeId: context.nodeId, missingRequired })
      return createResult(false, {}, logs, errorMessage)
    }

    // 构建输出对象
    for (const variable of inputVariables) {
      const varName = variable.name || variable.id
      if (variable.value !== undefined) {
        // 尝试解析 JSON（对于 Object 和 Array 类型）
        if (variable.type === DataType.OBJECT || variable.type === DataType.ARRAY) {
          try {
            outputData[varName] = typeof variable.value === 'string'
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
    // 兼容旧的 data 字段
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
  }

  logs.push({ level: 'info', message })
  logStore.info(message, details)

  return createResult(true, outputData, logs)
}

export const executeEndNode: NodeExecutor = async context => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { outputFormat = 'json' } = context.properties
  const startTime = new Date()

  let output: string
  if (context.inputData !== undefined) {
    if (outputFormat === 'text') {
      output = String(context.inputData)
    } else {
      try {
        output = JSON.stringify(context.inputData, null, 2)
      } catch {
        output = String(context.inputData)
      }
    }
  }

  const duration = new Date().getTime() - startTime.getTime()
  const nodeText = getNodeText(context)
  const inputType = typeof context.inputData
  const outputType = typeof context.inputData

  const message = `结束节点 ${nodeText}: 执行成功 (${duration}ms) | 入参类型: ${inputType} | 出参类型: ${outputType}`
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
    outputFormat
  }

  logs.push({ level: 'info', message })
  logStore.info(message, details)

  return createResult(true, context.inputData, logs)
}

export const executeHttpRequestNode: NodeExecutor = async context => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { method = 'GET', url = 'http://localhost:1880/api', headers = '{}', timeout = 5000, body = '' } = context.properties
  const startTime = new Date()

  try {
    let parsedHeaders: Record<string, string> = {}
    try {
      parsedHeaders = JSON.parse(headers)
    } catch {
      parsedHeaders = {}
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeout)

    const fetchOptions: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...parsedHeaders
      },
      signal: controller.signal
    }

    if (['POST', 'PUT', 'PATCH'].includes(method) && body) {
      fetchOptions.body = body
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
      statusText: response.statusText,
      headers: headersObj,
      data: responseData,
      duration
    }

    clearTimeout(timeoutId)

    const nodeText = getNodeText(context)
    const inputType = typeof context.inputData
    const outputType = typeof result
    const executionStatus: 'completed' | 'error' = response.ok ? 'completed' : 'error'

    const message = `HTTP请求节点 ${nodeText}: ${response.status} ${response.statusText} (${duration}ms) | ${method} ${url} | 入参类型: ${inputType} | 出参类型: ${outputType}`
    const details = {
      nodeId: context.nodeId,
      nodeType: context.nodeType,
      executionStatus,
      startTime: startTime.toISOString(),
      duration,
      inputData: context.inputData,
      outputData: result,
      inputType,
      outputType,
      request: {
        method,
        url,
        headers: parsedHeaders,
        body: ['POST', 'PUT', 'PATCH'].includes(method) ? body : undefined
      },
      response: {
        status: response.status,
        statusText: response.statusText,
        headers: headersObj,
        data: responseData
      }
    }

    if (response.ok) {
      logs.push({ level: 'info', message })
      logStore.info(message, details)
    } else {
      logs.push({ level: 'error', message })
      logStore.error(message, details)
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
      inputData: context.inputData,
      outputData: { error: errorMessage },
      inputType,
      outputType: 'object',
      request: {
        method,
        url,
        headers: {},
        body: ['POST', 'PUT', 'PATCH'].includes(method) ? body : undefined
      },
      error: errorMessage
    }

    logs.push({ level: 'error', message })
    logStore.error(message, details)

    return createResult(false, { error: errorMessage }, logs, message)
  }
}

export const executeHttpInputNode: NodeExecutor = async context => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { method = 'GET', path = '/api/data', port = 1880 } = context.properties
  const startTime = new Date()

  const result = {
    method,
    path,
    port,
    payload: context.inputData,
    timestamp: new Date().toISOString()
  }

  const duration = new Date().getTime() - startTime.getTime()
  const nodeText = getNodeText(context)
  const inputType = typeof context.inputData
  const outputType = typeof result

  const message = `HTTP输入节点 ${nodeText}: 执行成功 (${duration}ms) | 监听: ${method} ${path} | 端口: ${port} | 入参类型: ${inputType} | 出参类型: ${outputType}`
  const details = {
    nodeId: context.nodeId,
    nodeType: context.nodeType,
    executionStatus: 'completed' as const,
    startTime: startTime.toISOString(),
    duration,
    inputData: context.inputData,
    outputData: result,
    inputType,
    outputType,
    config: {
      method,
      path,
      port
    }
  }

  logs.push({ level: 'info', message })
  logStore.info(message, details)

  return createResult(true, result, logs)
}

export const executeMqttInputNode: NodeExecutor = async context => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { broker = 'mqtt://localhost:1883', topic = 'sensors/#', qos = 0 } = context.properties
  const startTime = new Date()

  const result = {
    broker,
    topic,
    qos,
    payload: context.inputData,
    timestamp: new Date().toISOString()
  }

  const duration = new Date().getTime() - startTime.getTime()
  const nodeText = getNodeText(context)
  const inputType = typeof context.inputData
  const outputType = typeof result

  const message = `MQTT订阅节点 ${nodeText}: 执行成功 (${duration}ms) | 连接: ${broker} | 订阅: ${topic} | QoS: ${qos} | 入参类型: ${inputType} | 出参类型: ${outputType}`
  const details = {
    nodeId: context.nodeId,
    nodeType: context.nodeType,
    executionStatus: 'completed' as const,
    startTime: startTime.toISOString(),
    duration,
    inputData: context.inputData,
    outputData: result,
    inputType,
    outputType,
    config: {
      broker,
      topic,
      qos
    }
  }

  logs.push({ level: 'info', message })
  logStore.info(message, details)

  return createResult(true, result, logs)
}

export const executeMqttOutputNode: NodeExecutor = async context => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { broker = 'mqtt://localhost:1883', topic = 'commands/', qos = 0, retain = false } = context.properties
  const startTime = new Date()

  const result = {
    broker,
    topic,
    qos,
    retain,
    payload: context.inputData,
    timestamp: new Date().toISOString()
  }

  const duration = new Date().getTime() - startTime.getTime()
  const nodeText = getNodeText(context)
  const inputType = typeof context.inputData
  const outputType = typeof result

  const message = `MQTT发布节点 ${nodeText}: 执行成功 (${duration}ms) | 发布到: ${broker}${topic} | QoS: ${qos} | Retain: ${retain} | 入参类型: ${inputType} | 出参类型: ${outputType}`
  const details = {
    nodeId: context.nodeId,
    nodeType: context.nodeType,
    executionStatus: 'completed' as const,
    startTime: startTime.toISOString(),
    duration,
    inputData: context.inputData,
    outputData: result,
    inputType,
    outputType,
    config: {
      broker,
      topic,
      qos,
      retain
    }
  }

  logs.push({ level: 'info', message })
  logStore.info(message, details)

  return createResult(true, result, logs)
}

export const executeInjectNode: NodeExecutor = async context => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { interval = 1000, payload = '{}' } = context.properties
  const startTime = new Date()

  let parsedPayload: any = payload
  try {
    parsedPayload = JSON.parse(payload)
  } catch {
    parsedPayload = payload
  }

  const result = {
    interval,
    payload: parsedPayload,
    timestamp: new Date().toISOString()
  }

  const duration = new Date().getTime() - startTime.getTime()
  const nodeText = getNodeText(context)
  const inputType = typeof context.inputData
  const outputType = typeof result

  const message = `定时器节点 ${nodeText}: 执行成功 (${duration}ms) | 间隔: ${interval}ms | 入参类型: ${inputType} | 出参类型: ${outputType}`
  const details = {
    nodeId: context.nodeId,
    nodeType: context.nodeType,
    executionStatus: 'completed' as const,
    startTime: startTime.toISOString(),
    duration,
    inputData: context.inputData,
    outputData: result,
    inputType,
    outputType,
    config: {
      interval,
      payload
    }
  }

  logs.push({ level: 'info', message })
  logStore.info(message, details)

  return createResult(true, result, logs)
}

export const executeFunctionNode: NodeExecutor = async context => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { function: funcCode = 'return msg.payload', timeout = 5000 } = context.properties
  const startTime = new Date()

  try {
    const msg = {
      payload: context.inputData,
      properties: context.properties
    }

    const func = new Function('msg', funcCode)
    const execStartTime = Date.now()
    const result = func(msg)
    const execDuration = Date.now() - execStartTime
    const totalDuration = new Date().getTime() - startTime.getTime()

    const nodeText = getNodeText(context)
    const inputType = typeof context.inputData
    const outputType = typeof result

    const message = `函数处理节点 ${nodeText}: 执行成功 (${totalDuration}ms) | 执行时间: ${execDuration}ms | 入参类型: ${inputType} | 出参类型: ${outputType}`
    const details = {
      nodeId: context.nodeId,
      nodeType: context.nodeType,
      executionStatus: 'completed' as const,
      startTime: startTime.toISOString(),
      duration: totalDuration,
      execDuration,
      inputData: context.inputData,
      outputData: result,
      inputType,
      outputType,
      config: {
        timeout
      }
    }

    logs.push({ level: 'info', message })
    logStore.info(message, details)

    return createResult(true, result, logs)
  } catch (error) {
    const duration = new Date().getTime() - startTime.getTime()
    const nodeText = getNodeText(context)
    const inputType = typeof context.inputData
    const errorMessage = String(error instanceof Error ? error.message : error)

    const message = `函数处理节点 ${nodeText}: 执行错误 (${duration}ms) | 错误: ${errorMessage} | 入参类型: ${inputType}`
    const details = {
      nodeId: context.nodeId,
      nodeType: context.nodeType,
      executionStatus: 'error' as const,
      startTime: startTime.toISOString(),
      duration,
      inputData: context.inputData,
      outputData: context.inputData,
      inputType,
      outputType: typeof context.inputData,
      error: errorMessage,
      config: {
        timeout
      }
    }

    logs.push({ level: 'error', message })
    logStore.error(message, details)

    return createResult(false, context.inputData, logs, message)
  }
}

export const executeTemplateNode: NodeExecutor = async context => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { template = '{{msg.payload}}', format = 'mustache' } = context.properties
  const startTime = new Date()

  const msg = {
    payload: context.inputData
  }

  let result = template
  const matches = template.match(/\{\{([^}]+)\}\}/g)
  if (matches) {
    matches.forEach((match: string) => {
      const path = match.slice(2, -2).trim()
      const value = path.split('.').reduce(
        (obj: any, key: string) => {
          if (obj && typeof obj === 'object') {
            return obj[key]
          }
          return undefined
        },
        { msg }
      )
      result = result.replace(match, String(value ?? ''))
    })
  }

  const duration = new Date().getTime() - startTime.getTime()
  const nodeText = getNodeText(context)
  const inputType = typeof context.inputData
  const outputType = typeof result

  const message = `模板处理节点 ${nodeText}: 执行成功 (${duration}ms) | 格式: ${format} | 入参类型: ${inputType} | 出参类型: ${outputType}`
  const details = {
    nodeId: context.nodeId,
    nodeType: context.nodeType,
    executionStatus: 'completed' as const,
    startTime: startTime.toISOString(),
    duration,
    inputData: context.inputData,
    outputData: result,
    inputType,
    outputType,
    config: {
      format,
      templateLength: template.length
    }
  }

  logs.push({ level: 'info', message })
  logStore.info(message, details)

  return createResult(true, result, logs)
}

export const executeConvertNode: NodeExecutor = async context => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { operation = 'toString', encoding = 'utf8' } = context.properties
  const startTime = new Date()

  let result: any
  let executionStatus: 'completed' | 'error' = 'completed'
  let errorMessage: string | undefined

  switch (operation) {
    case 'toString':
      result = String(context.inputData)
      break
    case 'toNumber':
      result = Number(context.inputData)
      if (isNaN(result)) {
        executionStatus = 'error'
        errorMessage = '转换结果为 NaN'
      }
      break
    case 'toBoolean':
      result = Boolean(context.inputData)
      break
    case 'toJSON':
      try {
        result = JSON.stringify(context.inputData, null, 2)
      } catch (error) {
        result = String(context.inputData)
      }
      break
    case 'parseJSON':
      try {
        result = JSON.parse(String(context.inputData))
      } catch (error) {
        executionStatus = 'error'
        errorMessage = 'JSON解析失败'
        result = context.inputData
      }
      break
    default:
      result = context.inputData
  }

  const duration = new Date().getTime() - startTime.getTime()
  const nodeText = getNodeText(context)
  const inputType = typeof context.inputData
  const outputType = typeof result

  let message: string
  if (executionStatus === 'completed') {
    message = `转换处理节点 ${nodeText}: 执行成功 (${duration}ms) | 操作: ${operation} | 入参类型: ${inputType} | 出参类型: ${outputType}`
  } else {
    message = `转换处理节点 ${nodeText}: 执行错误 (${duration}ms) | 操作: ${operation} | 错误: ${errorMessage} | 入参类型: ${inputType}`
  }

  const details = {
    nodeId: context.nodeId,
    nodeType: context.nodeType,
    executionStatus,
    startTime: startTime.toISOString(),
    duration,
    inputData: context.inputData,
    outputData: result,
    inputType,
    outputType,
    config: {
      operation,
      encoding
    },
    error: errorMessage
  }

  if (executionStatus === 'completed') {
    logs.push({ level: 'info', message })
    logStore.info(message, details)
  } else {
    logs.push({ level: 'error', message })
    logStore.error(message, details)
  }

  return createResult(true, result, logs)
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
      
      const evaluationSteps = ruleResults.map(r => {
        const logicPrefix = r.ruleIndex === 1 ? '' : `${r.logicRelation || 'AND'} `
        return `[规则${r.ruleIndex}: ${logicPrefix}结果=${r.ruleResult}, 累积=${r.accumulatedResult}]`
      }).join(' ')
      
      logs.push({ 
        level: 'debug', 
        message: `条件规则左结合评估: ${evaluationSteps} => 最终结果=${result}` 
      })
      
      const detailedSteps = ruleResults.map(r => ({
        规则序号: r.ruleIndex,
        逻辑关系: r.ruleIndex === 1 ? '起始' : (r.logicRelation || 'AND'),
        规则结果: r.ruleResult,
        累积结果: r.accumulatedResult
      }))
      
      logStore.debug('条件规则评估详情', {
        nodeId: context.nodeId,
        evaluationSteps: detailedSteps,
        finalResult: result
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
      error: errorMessage
    }

    logs.push({ level: 'error', message })
    logStore.error(message, details)

    return createResult(false, context.inputData, logs, message)
  }

  const duration = new Date().getTime() - startTime.getTime()
  const nodeText = getNodeText(context)
  const inputType = typeof context.inputData
  const outputType = 'object'

  const message = `条件判断节点 ${nodeText}: 执行成功 (${duration}ms) | 条件: "${conditionDescription || condition}" | 结果: ${result} | 入参类型: ${inputType} | 出参类型: ${outputType}`
  const details = {
    nodeId: context.nodeId,
    nodeType: context.nodeType,
    executionStatus,
    startTime: startTime.toISOString(),
    duration,
    inputData: context.inputData,
    outputData: { condition: conditionDescription || condition, result, payload: context.inputData },
    inputType,
    outputType,
    config: {
      condition,
      conditionRules,
      trueOutput,
      falseOutput
    },
    result
  }

  logs.push({ level: 'info', message })
  logStore.info(message, details)

  return createResult(true, { condition: conditionDescription || condition, result, payload: context.inputData }, logs)
}

export const executeSwitchNode: NodeExecutor = async context => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const executionStore = getExecutionStore()
  const { switchRules = [], enableDefaultOutput = true } = context.properties
  const startTime = new Date()

  if (!switchRules || switchRules.length === 0) {
    const duration = new Date().getTime() - startTime.getTime()
    const nodeText = getNodeText(context)
    const message = `开关节点 ${nodeText}: 无规则配置 (${duration}ms)`
    logs.push({ level: 'warning', message })
    logStore.warning(message, { nodeId: context.nodeId, nodeType: context.nodeType })
    
    return createResult(true, {
      matchedIndex: enableDefaultOutput ? -1 : undefined,
      matchedLabel: enableDefaultOutput ? '默认' : undefined,
      payload: context.inputData
    }, logs)
  }

  let matchedIndex: number | undefined = undefined
  let matchedLabel: string | undefined = undefined
  const allErrors: string[] = []
  let enabledIndex = 0

  for (let i = 0; i < switchRules.length; i++) {
    const ruleItem = switchRules[i] as SwitchRuleItem
    
    if (isSwitchRule(ruleItem)) {
      if (!ruleItem.enabled) {
        continue
      }
      const evalResult = evaluateSwitchRule(ruleItem, executionStore, context.inputData)
      if (evalResult.error) {
        allErrors.push(evalResult.error)
        logs.push({ level: 'warning', message: `规则 ${i + 1} (${ruleItem.label}): ${evalResult.error}` })
      }
      if (evalResult.result) {
        matchedIndex = enabledIndex
        matchedLabel = ruleItem.label
        logs.push({ level: 'debug', message: `规则 ${i + 1} (${ruleItem.label}): 匹配成功` })
        break
      } else {
        logs.push({ level: 'debug', message: `规则 ${i + 1} (${ruleItem.label}): 未匹配` })
      }
      enabledIndex++
    } else if (isSwitchConditionGroup(ruleItem)) {
      if (!ruleItem.enabled) {
        continue
      }
      const groupResult = evaluateConditionGroup(ruleItem, executionStore, context.inputData)
      allErrors.push(...groupResult.errors)
      groupResult.errors.forEach(err => {
        logs.push({ level: 'warning', message: `条件组 ${i + 1}: ${err}` })
      })
      if (groupResult.result) {
        matchedIndex = enabledIndex
        matchedLabel = `条件组 ${i + 1}`
        logs.push({ level: 'debug', message: `条件组 ${i + 1}: 匹配成功` })
        break
      } else {
        logs.push({ level: 'debug', message: `条件组 ${i + 1}: 未匹配` })
      }
      enabledIndex++
    }
  }

  if (matchedIndex === undefined && enableDefaultOutput) {
    matchedIndex = -1
    matchedLabel = '默认'
    logs.push({ level: 'debug', message: '无匹配规则，使用默认输出' })
  }

  const duration = new Date().getTime() - startTime.getTime()
  const nodeText = getNodeText(context)
  const inputType = typeof context.inputData

  const outputData = {
    matchedIndex,
    matchedLabel,
    payload: context.inputData
  }

  const message = `开关节点 ${nodeText}: 执行成功 (${duration}ms) | 匹配: ${matchedLabel || '无'} | 索引: ${matchedIndex} | 入参类型: ${inputType}`
  const details = {
    nodeId: context.nodeId,
    nodeType: context.nodeType,
    executionStatus: 'completed' as const,
    startTime: startTime.toISOString(),
    duration,
    inputData: context.inputData,
    outputData,
    inputType,
    outputType: 'object',
    config: {
      rulesCount: switchRules.length,
      enableDefaultOutput
    },
    matchedIndex,
    matchedLabel,
    errors: allErrors.length > 0 ? allErrors : undefined
  }

  logs.push({ level: 'info', message })
  logStore.info(message, details)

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

  const message = `延迟节点 ${nodeText}: 执行成功 (${duration}ms) | 延迟时间: ${timeout}${unitLabel} (${delayMs}ms) | 入参类型: ${inputType} | 出参类型: ${outputType}`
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
    }
  }

  logs.push({ level: 'info', message })
  logStore.info(message, details)

  return createResult(true, context.inputData, logs)
}

export const executeDebugNode: NodeExecutor = async context => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { format = 'auto', active = true } = context.properties
  const startTime = new Date()

  if (!active) {
    const duration = new Date().getTime() - startTime.getTime()
    const nodeText = getNodeText(context)
    const message = `调试输出节点 ${nodeText}: 已禁用 (${duration}ms)`
    const details = {
      nodeId: context.nodeId,
      nodeType: context.nodeType,
      executionStatus: 'skipped' as const,
      startTime: startTime.toISOString(),
      duration,
      config: {
        format,
        active
      }
    }

    logs.push({ level: 'info', message })
    logStore.info(message, details)
    return createResult(true, context.inputData, logs)
  }

  let output: string
  switch (format) {
    case 'json':
      try {
        output = JSON.stringify(context.inputData, null, 2)
      } catch {
        output = String(context.inputData)
      }
      break
    case 'string':
      output = String(context.inputData)
      break
    case 'auto':
    default:
      if (typeof context.inputData === 'object') {
        try {
          output = JSON.stringify(context.inputData, null, 2)
        } catch {
          output = String(context.inputData)
        }
      } else {
        output = String(context.inputData)
      }
  }

  const duration = new Date().getTime() - startTime.getTime()
  const nodeText = getNodeText(context)
  const inputType = typeof context.inputData
  const outputType = typeof context.inputData

  const message = `调试输出节点 ${nodeText}: 执行成功 (${duration}ms) | 格式: ${format} | 入参类型: ${inputType} | 出参类型: ${outputType}`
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
      format,
      active
    },
    output
  }

  logs.push({ level: 'info', message })
  logStore.info(message, details)

  return createResult(true, context.inputData, logs)
}

export const executeFileNode: NodeExecutor = async context => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { operation = 'read', filename = '/tmp/data.txt', encoding = 'utf8' } = context.properties
  const startTime = new Date()

  const result = {
    operation,
    filename,
    encoding,
    payload: context.inputData,
    timestamp: new Date().toISOString()
  }

  const duration = new Date().getTime() - startTime.getTime()
  const nodeText = getNodeText(context)
  const inputType = typeof context.inputData
  const outputType = typeof result

  const message = `文件操作节点 ${nodeText}: 执行成功 (${duration}ms) | 操作: ${operation} | 文件: ${filename} | 编码: ${encoding} | 入参类型: ${inputType} | 出参类型: ${outputType}`
  const details = {
    nodeId: context.nodeId,
    nodeType: context.nodeType,
    executionStatus: 'completed' as const,
    startTime: startTime.toISOString(),
    duration,
    inputData: context.inputData,
    outputData: result,
    inputType,
    outputType,
    config: {
      operation,
      filename,
      encoding
    },
    warning: '浏览器环境不支持文件系统操作，仅模拟执行'
  }

  logs.push({ level: 'info', message })
  logStore.info(message, details)

  return createResult(true, result, logs)
}

export const executeDatabaseNode: NodeExecutor = async context => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { dbType = 'sqlite', query = 'SELECT * FROM table', connection = '' } = context.properties
  const startTime = new Date()

  const result = {
    dbType,
    query,
    connection,
    payload: context.inputData,
    timestamp: new Date().toISOString()
  }

  const duration = new Date().getTime() - startTime.getTime()
  const nodeText = getNodeText(context)
  const inputType = typeof context.inputData
  const outputType = typeof result

  const message = `数据库节点 ${nodeText}: 执行成功 (${duration}ms) | 类型: ${dbType} | 入参类型: ${inputType} | 出参类型: ${outputType}`
  const details = {
    nodeId: context.nodeId,
    nodeType: context.nodeType,
    executionStatus: 'completed' as const,
    startTime: startTime.toISOString(),
    duration,
    inputData: context.inputData,
    outputData: result,
    inputType,
    outputType,
    config: {
      dbType,
      query,
      connection
    },
    warning: '浏览器环境不支持直接数据库操作，仅模拟执行'
  }

  logs.push({ level: 'info', message })
  logStore.info(message, details)

  return createResult(true, result, logs)
}

export const executeContextNode: NodeExecutor = async context => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { operation = 'set', key = 'data', scope = 'flow' } = context.properties
  const startTime = new Date()

  const result = {
    operation,
    key,
    scope,
    value: context.inputData,
    timestamp: new Date().toISOString()
  }

  const duration = new Date().getTime() - startTime.getTime()
  const nodeText = getNodeText(context)
  const inputType = typeof context.inputData
  const outputType = typeof result

  const message = `上下文存储节点 ${nodeText}: 执行成功 (${duration}ms) | 操作: ${operation} | 键: ${key} | 作用域: ${scope} | 入参类型: ${inputType} | 出参类型: ${outputType}`
  const details = {
    nodeId: context.nodeId,
    nodeType: context.nodeType,
    executionStatus: 'completed' as const,
    startTime: startTime.toISOString(),
    duration,
    inputData: context.inputData,
    outputData: result,
    inputType,
    outputType,
    config: {
      operation,
      key,
      scope
    }
  }

  logs.push({ level: 'info', message })
  logStore.info(message, details)

  return createResult(true, result, logs)
}

const nodeExecutors: Map<string, NodeExecutor> = new Map([
  ['start-node', executeStartNode],
  ['end-node', executeEndNode],
  ['http-input', executeHttpInputNode],
  ['mqtt-input', executeMqttInputNode],
  ['inject-input', executeInjectNode],
  ['http-request', executeHttpRequestNode],
  ['mqtt-output', executeMqttOutputNode],
  ['debug-output', executeDebugNode],
  ['function-process', executeFunctionNode],
  ['template-process', executeTemplateNode],
  ['convert-process', executeConvertNode],
  ['condition-logic', executeConditionNode],
  ['switch-logic', executeSwitchNode],
  ['delay-logic', executeDelayNode],
  ['file-storage', executeFileNode],
  ['database-storage', executeDatabaseNode],
  ['context-storage', executeContextNode]
])

export const executeNode = async (context: NodeExecutionContext): Promise<NodeExecutionResult> => {
  const executor = nodeExecutors.get(context.nodeType)

  if (!executor) {
    const logs: NodeExecutionResult['logs'] = []
    const logStore = getLogStore()
    const warningMessage = `未知节点类型: ${context.nodeType}`
    logs.push({ level: 'warning', message: warningMessage })
    logStore.warning(warningMessage, { nodeId: context.nodeId, nodeType: context.nodeType })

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
      stack: error instanceof Error ? error.stack : undefined
    }

    logs.push({ level: 'error', message: errorMessage })
    logStore.error(`节点 ${nodeText} 执行异常: ${errorMessage}`, details)

    return createResult(false, context.inputData, logs, errorMessage)
  }
}

export { nodeExecutors }
