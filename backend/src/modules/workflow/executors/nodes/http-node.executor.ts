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
  retry: 0,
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

interface HttpRequestParams {
  method: string;
  url: string;
  headers: Record<string, string>;
  body: string;
  timeout: number;
}

interface HttpFetchResult {
  success: boolean;
  result?: {
    status: number;
    statusText: string;
    headers: Record<string, string>;
    data: string;
    duration: number;
  };
  error?: string;
  response?: {
    status: number;
    statusText: string;
    headers: Record<string, string>;
    data: any;
  };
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

interface AttemptResult {
  attemptNumber: number;
  success: boolean;
  status?: number;
  statusText?: string;
  error?: string;
  duration: number;
  timestamp: Date;
}

async function executeHttpRequest(
  params: HttpRequestParams,
  logger: NodeExecutionLogger,
  attemptNumber: number,
  maxAttempts: number,
): Promise<{ result: HttpFetchResult; attemptResult: AttemptResult }> {
  const { method, url, headers, body, timeout } = params;
  const attemptTimestamp = new Date();
  const attemptStartTime = Date.now();

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const fetchOptions: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      signal: controller.signal,
    };

    if (['POST', 'PUT', 'PATCH'].includes(method) && body) {
      fetchOptions.body = body;
    }

    const response = await fetch(url, fetchOptions);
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

    const attemptDuration = Date.now() - attemptStartTime;
    const result = {
      status: response.status,
      statusText: response.statusText,
      headers: headersObj,
      data:
        typeof responseData === 'object'
          ? JSON.stringify(responseData)
          : responseData,
      duration: attemptDuration,
    };

    clearTimeout(timeoutId);

    const attemptResult: AttemptResult = {
      attemptNumber,
      success: response.ok,
      status: response.status,
      statusText: response.statusText,
      duration: attemptDuration,
      timestamp: attemptTimestamp,
    };

    logger.logInfo(
      `Attempt ${attemptNumber}/${maxAttempts} - ${response.status} ${response.statusText} (${attemptDuration}ms)`,
    );

    return {
      result: {
        success: response.ok,
        result,
        response: {
          status: response.status,
          statusText: response.statusText,
          headers: headersObj,
          data: responseData,
        },
      },
      attemptResult,
    };
  } catch (error) {
    clearTimeout(timeoutId);
    const errorMessage = error instanceof Error ? error.message : String(error);
    const attemptDuration = Date.now() - attemptStartTime;

    const attemptResult: AttemptResult = {
      attemptNumber,
      success: false,
      error: errorMessage,
      duration: attemptDuration,
      timestamp: attemptTimestamp,
    };

    logger.logWarning(
      `Attempt ${attemptNumber}/${maxAttempts} - Error: ${errorMessage} (${attemptDuration}ms)`,
    );

    return {
      result: {
        success: false,
        error: errorMessage,
      },
      attemptResult,
    };
  }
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
    retry = HTTP_DEFAULTS.retry,
    bodyParams,
    headerParams,
    authParams,
    queryParams,
  } = properties;

  const retryCount = Math.max(0, Math.floor(Number(retry) || 0));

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

  const requestParams: HttpRequestParams = {
    method,
    url: finalUrl,
    headers: resolvedHeaders,
    body: requestBody,
    timeout,
  };

  const attemptResults: AttemptResult[] = [];
  let lastResult: HttpFetchResult | null = null;
  let attemptNumber = 0;
  const maxAttempts = retryCount + 1;

  while (attemptNumber < maxAttempts) {
    attemptNumber++;

    const { result, attemptResult } = await executeHttpRequest(
      requestParams,
      logger,
      attemptNumber,
      maxAttempts,
    );

    lastResult = result;
    attemptResults.push(attemptResult);

    if (result.success) {
      const totalAttempts = attemptNumber;
      const successMessage =
        totalAttempts === 1
          ? `成功（第1次尝试）`
          : `成功（共${totalAttempts}次尝试）`;

      const message = `${result.response!.status} ${result.response!.statusText} | ${method} ${finalUrl}`;

      logger.logInfo(successMessage);

      await logger.logSuccess(result.result, message, {
        request: {
          method,
          url: finalUrl,
          headers: resolvedHeaders,
          body: requestBody || undefined,
        },
        response: result.response,
        totalAttempts,
        attemptHistory: attemptResults.map((a) => ({
          attempt: a.attemptNumber,
          status: a.status,
          statusText: a.statusText,
          error: a.error,
          duration: a.duration,
          timestamp: a.timestamp,
        })),
      });

      return {
        success: true,
        outputData: result.result,
        logs: logger.getLogs(),
      };
    }

    if (attemptNumber < maxAttempts) {
      const errorMsg =
        result.error ||
        `${result.response?.status} ${result.response?.statusText}`;
      logger.logWarning(`请求失败 (${errorMsg})，准备重试...`);
    }
  }

  const totalAttempts = attemptNumber;
  const attemptSummary = attemptResults
    .map((a, idx) => {
      const resultText = a.status
        ? `${a.status} ${a.statusText}`
        : a.error || 'Unknown error';
      return `第${idx + 1}次: ${resultText}`;
    })
    .join(', ');

  if (lastResult && lastResult.response) {
    const message = `${lastResult.response.status} ${lastResult.response.statusText} | ${method} ${finalUrl}`;

    logger.logError(`所有请求尝试均失败（共${totalAttempts}次尝试）`);

    await logger.logFailure(message, lastResult.result, {
      request: {
        method,
        url: finalUrl,
        headers: resolvedHeaders,
        body: requestBody || undefined,
      },
      response: lastResult.response,
      totalAttempts,
      attemptSummary,
      attemptHistory: attemptResults.map((a) => ({
        attempt: a.attemptNumber,
        status: a.status,
        statusText: a.statusText,
        error: a.error,
        duration: a.duration,
        timestamp: a.timestamp,
      })),
    });

    return {
      success: false,
      outputData: lastResult.result,
      logs: logger.getLogs(),
    };
  }

  const errorMessage = lastResult?.error || '请求失败';

  logger.logError(`所有请求尝试均失败（共${totalAttempts}次尝试）`);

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
      totalAttempts,
      attemptSummary,
      attemptHistory: attemptResults.map((a) => ({
        attempt: a.attemptNumber,
        status: a.status,
        statusText: a.statusText,
        error: a.error,
        duration: a.duration,
        timestamp: a.timestamp,
      })),
    },
  );

  return {
    success: false,
    outputData: undefined,
    error: errorMessage,
    logs: logger.getLogs(),
  };
};

nodeRegistry.register({
  type: 'http-node',
  executor: executeHttpNode,
  description: 'HTTP请求节点执行器，支持GET/POST/PUT/DELETE等方法，支持重试',
});
