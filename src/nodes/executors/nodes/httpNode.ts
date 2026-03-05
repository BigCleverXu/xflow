import type { NodeExecutionContext, NodeExecutionResult, NodeExecutor } from '@/types/executor'
import { getLogStore, getExecutionStore, getFlowStore, getNodeText, createResult, getNestedValue } from '@/nodes/executors/utils'
import { ReplayProtection } from '@/nodes/auth'
import type { AuthParamMapping } from '@/types/model/node'
import { filterNodeIdFromInputData } from '@/utils/logFilterUtils'
import { HTTP_DEFAULTS } from '@/config/httpConfig'
import { toDate, toMillis } from '@/utils/dateUtils'

export const executeHttpNode: NodeExecutor = async context => {
  const logs: NodeExecutionResult['logs'] = []
  const logStore = getLogStore()
  const executionStore = getExecutionStore()
  const flowStore = getFlowStore()
  const { method = 'GET', url: rawUrl = HTTP_DEFAULTS.url, headers = '{}', timeout = HTTP_DEFAULTS.timeout, bodyParams, headerParams } = context.properties
  const startTime = toDate()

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

  const authParams = context.properties.authParams as AuthParamMapping[] | undefined
  const getAuthParamsInputData = (): Array<Record<string, any>> => {
    const inputData: Array<Record<string, any>> = []

    if (authParams && Array.isArray(authParams)) {
      for (const param of authParams) {
        if (param.key) {
          const locationLabel = param.location === 'query' ? 'Query' : 'Header'
          const outerKey = `鉴权-${locationLabel}-${param.key}`

          if (param.valueType === 'fixed') {
            const regex = /\{\{([^}]+)\}\}/g
            const matches = [...(param.fixedValue?.matchAll(regex) || [])]

            if (matches.length > 0) {
              for (const match of matches) {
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

                const innerKey = `${nodeLabel}的${fieldPath}属性`
                inputData.push({ [outerKey]: { [innerKey]: actualValue } })
              }
            } else {
              inputData.push({ [outerKey]: { 固定值: param.fixedValue || '' } })
            }
          } else if (param.sourceNodeId) {
            const nodeLabel = getNodeLabel(param.sourceNodeId)
            const fieldPath = param.sourceFieldPath || '全部输出'

            const nodeOutput = executionStore.getNodeOutput(param.sourceNodeId)
            let actualValue: any = undefined
            if (nodeOutput !== undefined) {
              actualValue = param.sourceFieldPath ? getNestedValue(nodeOutput, param.sourceFieldPath) : nodeOutput
            }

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

  let url = resolveVariableReferences(rawUrl)
  const urlInputData = getUrlInputData()
  const headersInputData = getHeadersInputData()
  const bodyParamsInputData = getBodyParamsInputData()
  const authParamsInputData = getAuthParamsInputData()
  const allInputData = [...urlInputData, ...headersInputData, ...bodyParamsInputData, ...authParamsInputData]

  const sanitizeHeaders = (headers: Record<string, string>): Record<string, string> => {
    return { ...headers }
  }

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

    const authQueryParams: Record<string, string> = {}
    if (authParams && Array.isArray(authParams) && authParams.length > 0) {
      for (const param of authParams) {
        if (param.key) {
          let value = ''
          if (param.valueType === 'fixed') {
            value = resolveVariableReferences(param.fixedValue || '')
          } else if (param.sourceNodeId) {
            const nodeOutput = executionStore.getNodeOutput(param.sourceNodeId)
            if (nodeOutput !== undefined) {
              value = param.sourceFieldPath ? getNestedValue(nodeOutput, param.sourceFieldPath) : nodeOutput
            }
          }
          if (param.location === 'query') {
            authQueryParams[param.key] = String(value)
          } else {
            resolvedHeaders[param.key] = String(value)
          }
        }
      }
    }

    if (Object.keys(authQueryParams).length > 0) {
      const queryString = new URLSearchParams(authQueryParams).toString()
      url = url.includes('?') ? `${url}&${queryString}` : `${url}?${queryString}`
    }

    const replayProtectionEnabled = context.properties.replayProtectionEnabled === true
    let replayProtection: ReplayProtection | undefined

    if (replayProtectionEnabled) {
      replayProtection = new ReplayProtection({
        enableTimestamp: context.properties.replayProtectionTimestamp ?? true,
        enableNonce: context.properties.replayProtectionNonce ?? true,
        timestampWindow: context.properties.replayProtectionWindow,
        nonceCacheSize: context.properties.replayProtectionNonceCacheSize
      })
      const protectedHeaders = replayProtection.generateProtectedHeaders()
      resolvedHeaders = { ...resolvedHeaders, ...protectedHeaders }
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

    const duration = toMillis() - toMillis(startTime)
    const result = {
      status: response.status,
      headers: JSON.stringify(headersObj),
      data: typeof responseData === 'string' ? responseData : JSON.stringify(responseData),
      duration
    }

    clearTimeout(timeoutId)

    const nodeText = getNodeText(context)
    const actualInputData = filterNodeIdFromInputData(allInputData.length > 0 ? allInputData : context.inputData)
    const inputType = typeof actualInputData
    const outputType = typeof result
    const executionStatus: 'completed' | 'error' = response.ok ? 'completed' : 'error'

    const message = `HTTP请求节点 ${nodeText}: ${response.status} ${response.statusText} | ${method} ${url}`
    const details = {
      nodeId: context.nodeId,
      nodeType: context.nodeType,
      executionStatus,
      startTime: startTime.toISOString(),
      duration,
      inputData: actualInputData,
      outputData: result,
      inputType,
      outputType,
      request: {
        method,
        url,
        headers: sanitizeHeaders(resolvedHeaders),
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
      logStore.execution('INFO', message, details, duration)
    } else {
      logs.push({ level: 'error', message })
      logStore.execution('ERROR', message, details, duration)
    }

    return createResult(response.ok, result, logs)
  } catch (error) {
    const duration = toMillis() - toMillis(startTime)
    const nodeText = getNodeText(context)
    const actualInputData = filterNodeIdFromInputData(allInputData.length > 0 ? allInputData : context.inputData)
    const inputType = typeof actualInputData
    const errorMessage = String(error instanceof Error ? error.message : error)

    const message = `HTTP请求节点 ${nodeText}: 请求失败 | ${method} ${url} | 错误: ${errorMessage}`
    const details = {
      nodeId: context.nodeId,
      nodeType: context.nodeType,
      executionStatus: 'error' as const,
      startTime: startTime.toISOString(),
      duration,
      inputData: actualInputData,
      outputData: { error: errorMessage },
      inputType,
      outputType: 'object',
      request: {
        method,
        url,
        headers: sanitizeHeaders(resolvedHeaders),
        body: requestBody || undefined,
        bodyParams: bodyParams && Array.isArray(bodyParams) && bodyParams.length > 0 ? bodyParams : undefined
      },
      traceId: context.traceId
    }

    logs.push({ level: 'error', message })
    logStore.execution('ERROR', message, details, duration)

    return createResult(false, undefined, logs, errorMessage)
  }

  return createResult(true, context.inputData, logs)
}
