import type { NodeExecutionContext, NodeExecutor } from '@/types/executor'
import {
  getExecutionStore,
  getFlowStore,
  getNodeText,
  getNestedValue,
} from '@/nodes/executors/utils'
import { ReplayProtection } from '@/nodes/auth'
import type { AuthParamMapping } from '@/types/model/node'
import { HTTP_DEFAULTS } from '@/config/httpConfig'

export const executeHttpNode: NodeExecutor = async (context) => {
  const executionStore = getExecutionStore()
  const flowStore = getFlowStore()
  const {
    method = 'GET',
    url: rawUrl = HTTP_DEFAULTS.url,
    headers = '{}',
    timeout = HTTP_DEFAULTS.timeout,
    bodyParams,
    headerParams,
  } = context.properties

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
            paramsObj[param.key] = param.sourceFieldPath
              ? getNestedValue(nodeOutput, param.sourceFieldPath)
              : nodeOutput
          }
        }
      }
    }
    requestBody = JSON.stringify(paramsObj)
  }

  const resolveVariableReferences = (template: string): string => {
    const regex = /\{\{([^}]+)\}\}/g
    return template.replace(regex, (match, ref) => {
      const [nodeId, ...propertyParts] = ref.trim().split('.')
      const propertyPath = propertyParts.join('.')

      const nodeOutput = executionStore.getNodeOutput(nodeId)
      if (nodeOutput === undefined) {
        return match
      }

      if (propertyPath) {
        const value = getNestedValue(nodeOutput, propertyPath)
        if (value === undefined) {
          return match
        }
        return String(value)
      }

      return String(nodeOutput)
    })
  }

  let url = resolveVariableReferences(rawUrl)

  const sanitizeHeaders = (
    headers: Record<string, string>,
  ): Record<string, string> => {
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

    if (
      headerParams &&
      Array.isArray(headerParams) &&
      headerParams.length > 0
    ) {
      for (const param of headerParams) {
        if (param.key) {
          if (param.valueType === 'fixed') {
            resolvedHeaders[param.key] = param.fixedValue || ''
          } else if (param.sourceNodeId) {
            const nodeOutput = executionStore.getNodeOutput(param.sourceNodeId)
            if (nodeOutput !== undefined) {
              resolvedHeaders[param.key] = param.sourceFieldPath
                ? getNestedValue(nodeOutput, param.sourceFieldPath)
                : nodeOutput
            }
          }
        }
      }
    }

    const authParams = context.properties.authParams as
      | AuthParamMapping[]
      | undefined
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
              value = param.sourceFieldPath
                ? getNestedValue(nodeOutput, param.sourceFieldPath)
                : nodeOutput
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
      url = url.includes('?')
        ? `${url}&${queryString}`
        : `${url}?${queryString}`
    }

    const replayProtectionEnabled =
      context.properties.replayProtectionEnabled === true
    let replayProtection: ReplayProtection | undefined

    if (replayProtectionEnabled) {
      replayProtection = new ReplayProtection({
        enableTimestamp: context.properties.replayProtectionTimestamp ?? true,
        enableNonce: context.properties.replayProtectionNonce ?? true,
        timestampWindow: context.properties.replayProtectionWindow,
        nonceCacheSize: context.properties.replayProtectionNonceCacheSize,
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
        ...resolvedHeaders,
      },
      signal: controller.signal,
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

    const result = {
      status: response.status,
      headers: JSON.stringify(headersObj),
      data:
        typeof responseData === 'string'
          ? responseData
          : JSON.stringify(responseData),
    }

    clearTimeout(timeoutId)

    return {
      success: response.ok,
      outputData: result,
      error: response.ok
        ? undefined
        : `${response.status} ${response.statusText}`,
    }
  } catch (error) {
    const errorMessage = String(error instanceof Error ? error.message : error)
    return { success: false, outputData: undefined, error: errorMessage }
  }
}
