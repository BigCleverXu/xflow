import { useLogStore } from '@/stores/log'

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

const createResult = (
  success: boolean,
  outputData: any,
  logs: Array<{ level: 'info' | 'warning' | 'error' | 'debug'; message: string }> = [],
  error?: string
): NodeExecutionResult => ({
  success,
  outputData,
  logs,
  error,
})

const getLogStore = () => {
  return useLogStore()
}

export const executeStartNode: NodeExecutor = async (context) => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { data } = context.properties

  const message = `开始节点 ${getNodeText(context)}: 流程开始执行`
  logs.push({ level: 'info', message })
  logStore.info(message, { nodeId: context.nodeId, nodeType: context.nodeType })

  let outputData = data
  if (typeof data === 'string' && data.trim()) {
    try {
      outputData = JSON.parse(data)
    } catch {
      outputData = data
    }
  }

  if (outputData !== undefined && outputData !== '') {
    const dataMessage = `开始节点 ${getNodeText(context)}: 初始数据 = ${JSON.stringify(outputData, null, 2)}`
    logs.push({ level: 'info', message: dataMessage })
    logStore.info(dataMessage, { nodeId: context.nodeId, nodeType: context.nodeType })
  }

  return createResult(true, outputData, logs)
}

export const executeEndNode: NodeExecutor = async (context) => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { outputFormat = 'json' } = context.properties

  const message = `结束节点 ${getNodeText(context)}: 流程执行结束`
  logs.push({ level: 'info', message })
  logStore.info(message, { nodeId: context.nodeId, nodeType: context.nodeType })

  if (context.inputData !== undefined) {
    let output: string
    if (outputFormat === 'text') {
      output = String(context.inputData)
    } else {
      try {
        output = JSON.stringify(context.inputData, null, 2)
      } catch {
        output = String(context.inputData)
      }
    }

    const dataMessage = `结束节点 ${getNodeText(context)}: 输出数据 = ${output}`
    logs.push({ level: 'info', message: dataMessage })
    logStore.info(dataMessage, { nodeId: context.nodeId, nodeType: context.nodeType })
  }

  return createResult(true, context.inputData, logs)
}

export const executeHttpRequestNode: NodeExecutor = async (context) => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { method = 'GET', url = 'http://localhost:1880/api', headers = '{}', timeout = 5000, body = '' } = context.properties

  const startMessage = `HTTP请求节点 ${getNodeText(context)}: 开始发送 ${method} 请求到 ${url}`
  logs.push({ level: 'info', message: startMessage })
  logStore.info(startMessage, { nodeId: context.nodeId, nodeType: context.nodeType })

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
        ...parsedHeaders,
      },
      signal: controller.signal,
    }

    if (['POST', 'PUT', 'PATCH'].includes(method) && body) {
      fetchOptions.body = body
    }

    const startTime = Date.now()
    const response = await fetch(url, fetchOptions)
    const duration = Date.now() - startTime

    clearTimeout(timeoutId)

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

    const result = {
      status: response.status,
      statusText: response.statusText,
      headers: headersObj,
      data: responseData,
      duration,
    }

    const successMessage = `HTTP请求节点 ${getNodeText(context)}: 响应 ${response.status} ${response.statusText} (${duration}ms)`
    logs.push({ level: 'info', message: successMessage })
    logStore.info(successMessage, { nodeId: context.nodeId, nodeType: context.nodeType })

    const dataMessage = `HTTP请求节点 ${getNodeText(context)}: 响应数据 = ${JSON.stringify(result.data, null, 2)}`
    logs.push({ level: 'info', message: dataMessage })
    logStore.info(dataMessage, { nodeId: context.nodeId, nodeType: context.nodeType })

    if (!response.ok) {
      const errorMessage = `HTTP请求失败: ${response.status} ${response.statusText}`
      logs.push({ level: 'error', message: errorMessage })
      logStore.error(errorMessage, { nodeId: context.nodeId, nodeType: context.nodeType })
    }

    return createResult(response.ok, result, logs)
  } catch (error) {
    const errorMessage = `HTTP请求节点 ${getNodeText(context)}: 请求失败 - ${error instanceof Error ? error.message : String(error)}`
    logs.push({ level: 'error', message: errorMessage })
    logStore.error(errorMessage, { nodeId: context.nodeId, nodeType: context.nodeType })

    return createResult(false, { error: String(error) }, logs, errorMessage)
  }
}

export const executeHttpInputNode: NodeExecutor = async (context) => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { method = 'GET', path = '/api/data', port = 1880 } = context.properties

  const message = `HTTP输入节点 ${getNodeText(context)}: 监听 ${method} ${path} (端口: ${port})`
  logs.push({ level: 'info', message })
  logStore.info(message, { nodeId: context.nodeId, nodeType: context.nodeType })

  const result = {
    method,
    path,
    port,
    payload: context.inputData,
    timestamp: new Date().toISOString(),
  }

  return createResult(true, result, logs)
}

export const executeMqttInputNode: NodeExecutor = async (context) => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { broker = 'mqtt://localhost:1883', topic = 'sensors/#', qos = 0 } = context.properties

  const message = `MQTT订阅节点 ${getNodeText(context)}: 连接 ${broker} 订阅 ${topic} (QoS: ${qos})`
  logs.push({ level: 'info', message })
  logStore.info(message, { nodeId: context.nodeId, nodeType: context.nodeType })

  const result = {
    broker,
    topic,
    qos,
    payload: context.inputData,
    timestamp: new Date().toISOString(),
  }

  return createResult(true, result, logs)
}

export const executeMqttOutputNode: NodeExecutor = async (context) => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { broker = 'mqtt://localhost:1883', topic = 'commands/', qos = 0, retain = false } = context.properties

  const message = `MQTT发布节点 ${getNodeText(context)}: 发布到 ${broker}${topic} (QoS: ${qos}, Retain: ${retain})`
  logs.push({ level: 'info', message })
  logStore.info(message, { nodeId: context.nodeId, nodeType: context.nodeType })

  const dataMessage = `MQTT发布节点 ${getNodeText(context)}: 消息内容 = ${JSON.stringify(context.inputData, null, 2)}`
  logs.push({ level: 'info', message: dataMessage })
  logStore.info(dataMessage, { nodeId: context.nodeId, nodeType: context.nodeType })

  const result = {
    broker,
    topic,
    qos,
    retain,
    payload: context.inputData,
    timestamp: new Date().toISOString(),
  }

  return createResult(true, result, logs)
}

export const executeInjectNode: NodeExecutor = async (context) => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { interval = 1000, payload = '{}' } = context.properties

  const message = `定时器节点 ${getNodeText(context)}: 触发 (间隔: ${interval}ms)`
  logs.push({ level: 'info', message })
  logStore.info(message, { nodeId: context.nodeId, nodeType: context.nodeType })

  let parsedPayload: any = payload
  try {
    parsedPayload = JSON.parse(payload)
  } catch {
    parsedPayload = payload
  }

  const result = {
    interval,
    payload: parsedPayload,
    timestamp: new Date().toISOString(),
  }

  return createResult(true, result, logs)
}

export const executeFunctionNode: NodeExecutor = async (context) => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { function: funcCode = 'return msg.payload', timeout = 5000 } = context.properties

  const startMessage = `函数处理节点 ${getNodeText(context)}: 开始执行函数`
  logs.push({ level: 'info', message: startMessage })
  logStore.info(startMessage, { nodeId: context.nodeId, nodeType: context.nodeType })

  const codeMessage = `函数处理节点 ${getNodeText(context)}: 代码 = ${funcCode}`
  logs.push({ level: 'debug', message: codeMessage })
  logStore.debug(codeMessage, { nodeId: context.nodeId, nodeType: context.nodeType })

  try {
    const msg = {
      payload: context.inputData,
      properties: context.properties,
    }

    const func = new Function('msg', funcCode)
    const startTime = Date.now()
    const result = func(msg)
    const duration = Date.now() - startTime

    const successMessage = `函数处理节点 ${getNodeText(context)}: 执行成功 (${duration}ms)`
    logs.push({ level: 'info', message: successMessage })
    logStore.info(successMessage, { nodeId: context.nodeId, nodeType: context.nodeType })

    const resultMessage = `函数处理节点 ${getNodeText(context)}: 返回值 = ${JSON.stringify(result, null, 2)}`
    logs.push({ level: 'info', message: resultMessage })
    logStore.info(resultMessage, { nodeId: context.nodeId, nodeType: context.nodeType })

    return createResult(true, result, logs)
  } catch (error) {
    const errorMessage = `函数处理节点 ${getNodeText(context)}: 执行错误 - ${error instanceof Error ? error.message : String(error)}`
    logs.push({ level: 'error', message: errorMessage })
    logStore.error(errorMessage, { nodeId: context.nodeId, nodeType: context.nodeType })

    return createResult(false, context.inputData, logs, errorMessage)
  }
}

export const executeTemplateNode: NodeExecutor = async (context) => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { template = '{{msg.payload}}', format = 'mustache' } = context.properties

  const startMessage = `模板处理节点 ${getNodeText(context)}: 应用模板 (${format})`
  logs.push({ level: 'info', message: startMessage })
  logStore.info(startMessage, { nodeId: context.nodeId, nodeType: context.nodeType })

  const msg = {
    payload: context.inputData,
  }

  let result = template
  const matches = template.match(/\{\{([^}]+)\}\}/g)
  if (matches) {
    matches.forEach((match: string) => {
      const path = match.slice(2, -2).trim()
      const value = path.split('.').reduce((obj: any, key: string) => {
        if (obj && typeof obj === 'object') {
          return obj[key]
        }
        return undefined
      }, { msg })
      result = result.replace(match, String(value ?? ''))
    })
  }

  const resultMessage = `模板处理节点 ${getNodeText(context)}: 结果 = ${result}`
  logs.push({ level: 'info', message: resultMessage })
  logStore.info(resultMessage, { nodeId: context.nodeId, nodeType: context.nodeType })

  return createResult(true, result, logs)
}

export const executeConvertNode: NodeExecutor = async (context) => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { operation = 'toString', encoding = 'utf8' } = context.properties

  const startMessage = `转换处理节点 ${getNodeText(context)}: 执行 ${operation}`
  logs.push({ level: 'info', message: startMessage })
  logStore.info(startMessage, { nodeId: context.nodeId, nodeType: context.nodeType })

  let result: any

  switch (operation) {
    case 'toString':
      result = String(context.inputData)
      break
    case 'toNumber':
      result = Number(context.inputData)
      if (isNaN(result)) {
        const warningMessage = `转换处理节点 ${getNodeText(context)}: 转换结果为 NaN`
        logs.push({ level: 'warning', message: warningMessage })
        logStore.warning(warningMessage, { nodeId: context.nodeId, nodeType: context.nodeType })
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
        const errorMessage = `转换处理节点 ${getNodeText(context)}: JSON解析失败`
        logs.push({ level: 'error', message: errorMessage })
        logStore.error(errorMessage, { nodeId: context.nodeId, nodeType: context.nodeType })
        result = context.inputData
      }
      break
    default:
      result = context.inputData
  }

  const resultMessage = `转换处理节点 ${getNodeText(context)}: 结果 = ${JSON.stringify(result)}`
  logs.push({ level: 'info', message: resultMessage })
  logStore.info(resultMessage, { nodeId: context.nodeId, nodeType: context.nodeType })

  return createResult(true, result, logs)
}

export const executeConditionNode: NodeExecutor = async (context) => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { condition = 'msg.payload', trueOutput, falseOutput } = context.properties

  const startMessage = `条件判断节点 ${getNodeText(context)}: 评估条件`
  logs.push({ level: 'info', message: startMessage })
  logStore.info(startMessage, { nodeId: context.nodeId, nodeType: context.nodeType })

  const msg = {
    payload: context.inputData,
  }

  let result: boolean
  try {
    const evalCondition = condition.replace(/msg\.payload/g, 'msg.payload')
    const func = new Function('msg', `return ${evalCondition}`)
    result = Boolean(func(msg))
  } catch (error) {
    const errorMessage = `条件判断节点 ${getNodeText(context)}: 条件评估失败 - ${error instanceof Error ? error.message : String(error)}`
    logs.push({ level: 'error', message: errorMessage })
    logStore.error(errorMessage, { nodeId: context.nodeId, nodeType: context.nodeType })
    return createResult(false, context.inputData, logs, errorMessage)
  }

  const resultMessage = `条件判断节点 ${getNodeText(context)}: 条件 "${condition}" = ${result}`
  logs.push({ level: 'info', message: resultMessage })
  logStore.info(resultMessage, { nodeId: context.nodeId, nodeType: context.nodeType })

  return createResult(true, { condition, result, payload: context.inputData }, logs)
}

export const executeSwitchNode: NodeExecutor = async (context) => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { property = 'payload', rules = [] } = context.properties

  const startMessage = `开关节点 ${getNodeText(context)}: 检查属性 ${property}`
  logs.push({ level: 'info', message: startMessage })
  logStore.info(startMessage, { nodeId: context.nodeId, nodeType: context.nodeType })

  const value = property === 'payload' ? context.inputData : context.properties[property]

  const resultMessage = `开关节点 ${getNodeText(context)}: 值 = ${JSON.stringify(value)}`
  logs.push({ level: 'info', message: resultMessage })
  logStore.info(resultMessage, { nodeId: context.nodeId, nodeType: context.nodeType })

  return createResult(true, { property, value, payload: context.inputData }, logs)
}

export const executeDelayNode: NodeExecutor = async (context) => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { timeout = 1000 } = context.properties

  const startMessage = `延迟节点 ${getNodeText(context)}: 开始延迟 ${timeout}ms`
  logs.push({ level: 'info', message: startMessage })
  logStore.info(startMessage, { nodeId: context.nodeId, nodeType: context.nodeType })

  await new Promise((resolve) => setTimeout(resolve, timeout))

  const endMessage = `延迟节点 ${getNodeText(context)}: 延迟结束`
  logs.push({ level: 'info', message: endMessage })
  logStore.info(endMessage, { nodeId: context.nodeId, nodeType: context.nodeType })

  return createResult(true, context.inputData, logs)
}

export const executeDebugNode: NodeExecutor = async (context) => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { format = 'auto', active = true } = context.properties

  if (!active) {
    const skipMessage = `调试输出节点 ${getNodeText(context)}: 已禁用`
    logs.push({ level: 'info', message: skipMessage })
    return createResult(true, context.inputData, logs)
  }

  const startMessage = `调试输出节点 ${getNodeText(context)}: 输出调试信息`
  logs.push({ level: 'info', message: startMessage })
  logStore.info(startMessage, { nodeId: context.nodeId, nodeType: context.nodeType })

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

  const dataMessage = `调试输出节点 ${getNodeText(context)}: 数据 = ${output}`
  logs.push({ level: 'info', message: dataMessage })
  logStore.info(dataMessage, { nodeId: context.nodeId, nodeType: context.nodeType })

  return createResult(true, context.inputData, logs)
}

export const executeFileNode: NodeExecutor = async (context) => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { operation = 'read', filename = '/tmp/data.txt', encoding = 'utf8' } = context.properties

  const message = `文件操作节点 ${getNodeText(context)}: ${operation} ${filename}`
  logs.push({ level: 'info', message })
  logStore.info(message, { nodeId: context.nodeId, nodeType: context.nodeType })

  const warningMessage = `文件操作节点 ${getNodeText(context)}: 浏览器环境不支持文件系统操作，仅模拟执行`
  logs.push({ level: 'warning', message: warningMessage })
  logStore.warning(warningMessage, { nodeId: context.nodeId, nodeType: context.nodeType })

  const result = {
    operation,
    filename,
    encoding,
    payload: context.inputData,
    timestamp: new Date().toISOString(),
  }

  return createResult(true, result, logs)
}

export const executeDatabaseNode: NodeExecutor = async (context) => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { dbType = 'sqlite', query = 'SELECT * FROM table', connection = '' } = context.properties

  const message = `数据库节点 ${getNodeText(context)}: ${dbType} - ${query}`
  logs.push({ level: 'info', message })
  logStore.info(message, { nodeId: context.nodeId, nodeType: context.nodeType })

  const warningMessage = `数据库节点 ${getNodeText(context)}: 浏览器环境不支持直接数据库操作，仅模拟执行`
  logs.push({ level: 'warning', message: warningMessage })
  logStore.warning(warningMessage, { nodeId: context.nodeId, nodeType: context.nodeType })

  const result = {
    dbType,
    query,
    connection,
    payload: context.inputData,
    timestamp: new Date().toISOString(),
  }

  return createResult(true, result, logs)
}

export const executeContextNode: NodeExecutor = async (context) => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const { operation = 'set', key = 'data', scope = 'flow' } = context.properties

  const message = `上下文存储节点 ${getNodeText(context)}: ${operation} ${key} (${scope})`
  logs.push({ level: 'info', message })
  logStore.info(message, { nodeId: context.nodeId, nodeType: context.nodeType })

  const result = {
    operation,
    key,
    scope,
    value: context.inputData,
    timestamp: new Date().toISOString(),
  }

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
  ['context-storage', executeContextNode],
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

  return executor(context)
}

export { nodeExecutors }
