import type {
  NodeExecutor,
  NodeExecutionContext,
  NodeExecutionResult,
} from '../node-executor.interface';
import { nodeRegistry } from '../node-executor.registry';
import {
  createNodeLogger,
  type NodeExecutionLogger,
} from '../utils/node-execution-logger';

const HTTP_DEFAULTS = {
  url: 'https://api.example.com',
  timeout: 30000,
};

interface BodyParam {
  key: string;
  valueType: 'fixed' | 'dynamic';
  fixedValue?: string;
  sourceNodeId?: string;
  sourceFieldPath?: string;
}

interface HeaderParam {
  key: string;
  valueType: 'fixed' | 'dynamic';
  fixedValue?: string;
  sourceNodeId?: string;
  sourceFieldPath?: string;
}

interface AuthParam {
  id: string;
  key: string;
  location: 'header' | 'query';
  valueType: 'fixed' | 'node';
  fixedValue?: string;
  sourceNodeId?: string;
  sourceFieldPath?: string;
}

interface QueryParam {
  id: string;
  key: string;
  valueType: 'fixed' | 'node';
  fixedValue?: string;
  sourceNodeId?: string;
  sourceFieldPath?: string;
}

function getNestedValue(obj: any, path: string): any {
  if (!path) return obj;
  const keys = path.split('.');
  let result = obj;
  for (const key of keys) {
    if (result === null || result === undefined) return undefined;
    result = result[key];
  }
  return result;
}

function resolveVariableReferences(
  template: string,
  outputCache: Map<string, any>,
  logger: NodeExecutionLogger,
): string {
  const regex = /\{\{([^}]+)\}\}/g;
  return template.replace(regex, (match, ref) => {
    const [nodeId, ...propertyParts] = ref.trim().split('.');
    const propertyPath = propertyParts.join('.');

    logger.logDebug(
      `正在解析变量引用: ${match}, 节点ID: ${nodeId}, 属性路径: ${propertyPath || '无'}`,
    );

    const nodeOutput = outputCache.get(nodeId);
    if (nodeOutput === undefined) {
      const errorMsg = `无法解析变量引用 ${match}: 节点 ${nodeId} 的输出不存在`;
      logger.logError(errorMsg);
      return '';
    }

    if (propertyPath) {
      const value = getNestedValue(nodeOutput, propertyPath);
      if (value === undefined) {
        const errorMsg = `无法解析变量引用 ${match}: 属性 ${propertyPath} 不存在`;
        logger.logWarning(errorMsg);
        return '';
      }
      const stringValue = String(value);
      logger.logDebug(
        `变量引用 ${match} 解析成功: ${stringValue} (类型: ${typeof value})`,
      );
      return stringValue;
    }

    const stringValue = String(nodeOutput);
    logger.logDebug(
      `变量引用 ${match} 解析成功: ${stringValue} (类型: ${typeof nodeOutput})`,
    );
    return stringValue;
  });
}

export const executeHttpNode: NodeExecutor = async (
  context: NodeExecutionContext,
): Promise<NodeExecutionResult> => {
  const logger = createNodeLogger(context);
  const { properties, outputCache } = context;
  const {
    method = 'GET',
    url: rawUrl = HTTP_DEFAULTS.url,
    headers = '{}',
    timeout = HTTP_DEFAULTS.timeout,
    bodyParams,
    headerParams,
    authParams,
    queryParams,
  } = properties;

  let requestBody = '';
  if (bodyParams && Array.isArray(bodyParams) && bodyParams.length > 0) {
    const paramsObj: Record<string, any> = {};
    for (const param of bodyParams as BodyParam[]) {
      if (param.key) {
        if (param.valueType === 'fixed') {
          paramsObj[param.key] = param.fixedValue || '';
        } else if (param.sourceNodeId) {
          const nodeOutput = outputCache.get(param.sourceNodeId);
          if (nodeOutput !== undefined) {
            paramsObj[param.key] = param.sourceFieldPath
              ? getNestedValue(nodeOutput, param.sourceFieldPath)
              : nodeOutput;
          }
        }
      }
    }
    requestBody = JSON.stringify(paramsObj);
  }

  const url = resolveVariableReferences(rawUrl, outputCache, logger);

  let parsedHeaders: Record<string, string> = {};
  try {
    parsedHeaders = JSON.parse(headers);
  } catch {
    parsedHeaders = {};
  }

  const resolvedHeaders: Record<string, string> = {};
  for (const [key, value] of Object.entries(parsedHeaders)) {
    resolvedHeaders[key] = resolveVariableReferences(
      String(value),
      outputCache,
      logger,
    );
  }

  if (headerParams && Array.isArray(headerParams) && headerParams.length > 0) {
    for (const param of headerParams as HeaderParam[]) {
      if (param.key) {
        if (param.valueType === 'fixed') {
          resolvedHeaders[param.key] = param.fixedValue || '';
        } else if (param.sourceNodeId) {
          const nodeOutput = outputCache.get(param.sourceNodeId);
          if (nodeOutput !== undefined) {
            resolvedHeaders[param.key] = param.sourceFieldPath
              ? String(getNestedValue(nodeOutput, param.sourceFieldPath))
              : String(nodeOutput);
          }
        }
      }
    }
  }

  const authQueryParams: Record<string, string> = {};
  if (authParams && Array.isArray(authParams) && authParams.length > 0) {
    for (const param of authParams as AuthParam[]) {
      if (param.key) {
        let value = '';
        if (param.valueType === 'fixed') {
          value = resolveVariableReferences(
            param.fixedValue || '',
            outputCache,
            logger,
          );
        } else if (param.sourceNodeId) {
          const nodeOutput = outputCache.get(param.sourceNodeId);
          if (nodeOutput !== undefined) {
            const rawValue = param.sourceFieldPath
              ? getNestedValue(nodeOutput, param.sourceFieldPath)
              : nodeOutput;
            value = rawValue !== undefined ? String(rawValue) : '';
          }
        }
        if (param.location === 'query') {
          authQueryParams[param.key] = String(value);
        } else {
          resolvedHeaders[param.key] = String(value);
        }
      }
    }
  }

  const requestQueryParams: Record<string, string> = {};
  if (queryParams && Array.isArray(queryParams) && queryParams.length > 0) {
    for (const param of queryParams as QueryParam[]) {
      if (param.key) {
        let value = '';
        if (param.valueType === 'fixed') {
          value = resolveVariableReferences(
            param.fixedValue || '',
            outputCache,
            logger,
          );
        } else if (param.sourceNodeId) {
          const nodeOutput = outputCache.get(param.sourceNodeId);
          if (nodeOutput !== undefined) {
            const rawValue = param.sourceFieldPath
              ? getNestedValue(nodeOutput, param.sourceFieldPath)
              : nodeOutput;
            value = rawValue !== undefined ? String(rawValue) : '';
          }
        }
        requestQueryParams[param.key] = String(value);
      }
    }
  }

  const allQueryParams = { ...authQueryParams, ...requestQueryParams };

  let finalUrl = url;
  if (Object.keys(allQueryParams).length > 0) {
    const queryString = new URLSearchParams(allQueryParams).toString();
    finalUrl = url.includes('?')
      ? `${url}&${queryString}`
      : `${url}?${queryString}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const fetchOptions: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...resolvedHeaders,
      },
      signal: controller.signal,
    };

    if (['POST', 'PUT', 'PATCH'].includes(method) && requestBody) {
      fetchOptions.body = requestBody;
    }

    const response = await fetch(finalUrl, fetchOptions);
    const responseText = await response.text();
    let responseData: any;
    try {
      responseData = JSON.parse(responseText);
    } catch {
      responseData = responseText;
    }

    const headersObj: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      headersObj[key] = value;
    });

    const result = {
      status: response.status,
      statusText: response.statusText,
      headers: headersObj,
      data:
        typeof responseData === 'object'
          ? JSON.stringify(responseData)
          : responseData,
      duration: logger.getDuration(),
    };

    clearTimeout(timeoutId);

    const message = `${response.status} ${response.statusText} | ${method} ${finalUrl}`;

    if (response.ok) {
      await logger.logSuccess(result, message, {
        request: {
          method,
          url: finalUrl,
          headers: resolvedHeaders,
          body: requestBody || undefined,
        },
        response: {
          status: response.status,
          statusText: response.statusText,
          headers: headersObj,
          data: responseData,
        },
      });
    } else {
      await logger.logFailure(message, result, {
        request: {
          method,
          url: finalUrl,
          headers: resolvedHeaders,
          body: requestBody || undefined,
        },
        response: {
          status: response.status,
          statusText: response.statusText,
          headers: headersObj,
          data: responseData,
        },
      });
    }

    return {
      success: response.ok,
      outputData: result,
      logs: logger.getLogs(),
    };
  } catch (error) {
    clearTimeout(timeoutId);
    const errorMessage = error instanceof Error ? error.message : String(error);

    await logger.logFailure(
      errorMessage,
      { error: errorMessage },
      {
        request: {
          method,
          url: finalUrl,
          headers: resolvedHeaders,
          body: requestBody || undefined,
        },
      },
    );

    return {
      success: false,
      outputData: undefined,
      error: errorMessage,
      logs: logger.getLogs(),
    };
  }
};

nodeRegistry.register({
  type: 'http-node',
  executor: executeHttpNode,
  description: 'HTTP请求节点执行器，支持GET/POST/PUT/DELETE等方法',
});
