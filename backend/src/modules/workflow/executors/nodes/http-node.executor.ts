import { Logger } from '@nestjs/common';
import type {
  NodeExecutor,
  NodeExecutionContext,
  NodeExecutionResult,
} from '@/modules/workflow/executors/node-executor.interface';
import { nodeRegistry } from '@/modules/workflow/executors/node-executor.registry';
import {
  createNodeLogger,
  type NodeExecutionLogger,
} from '@/modules/workflow/executors/utils/node-execution-logger';
import {
  HttpClientFactory,
  DEFAULT_HTTP_CLIENT_CONFIG,
} from '@/common/http-client';
import { ErrorHandler } from '@/common/http-client/errors';
import { setupRetryStrategy } from '@/common/http-client/retry';
import { getNestedValue } from '@/common/utils/object.util';
import type { AxiosInstance, AxiosRequestConfig } from 'axios';
import type {
  BodyParam,
  HeaderParam,
  AuthParam,
  QueryParam,
} from '@/common/types/executor.types';

const HTTP_DEFAULTS = {
  url: 'https://api.example.com',
  timeout: 30000,
  retry: 0,
};

const logger = new Logger('HttpNodeExecutor');

interface HttpRequestParams {
  method: string;
  url: string;
  headers: Record<string, string>;
  body: string;
  timeout: number;
  retry: number;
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

interface UrlVariableReference {
  nodeId: string;
  propertyPath: string;
  value: any;
}

function resolveVariableReferences(
  template: string,
  outputCache: Map<string, any>,
  logger: NodeExecutionLogger,
  urlVariableRefs?: UrlVariableReference[],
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

    let value: any;
    if (propertyPath) {
      value = getNestedValue(nodeOutput, propertyPath);
      if (value === undefined) {
        const errorMsg = `无法解析变量引用 ${match}: 属性 ${propertyPath} 不存在`;
        logger.logWarning(errorMsg);
        return '';
      }
    } else {
      value = nodeOutput;
    }

    if (urlVariableRefs) {
      urlVariableRefs.push({
        nodeId,
        propertyPath,
        value,
      });
    }

    if (typeof value === 'string') {
      return value;
    } else if (typeof value === 'number' || typeof value === 'boolean') {
      return String(value);
    }
    return JSON.stringify(value);
  });
}

function resolveReferencesInValue(
  value: any,
  outputCache: Map<string, any>,
  logger: NodeExecutionLogger,
  urlVariableRefs?: UrlVariableReference[],
): any {
  if (typeof value === 'string') {
    if (value.startsWith('{{') && value.endsWith('}}')) {
      const resolved = resolveVariableReferences(value, outputCache, logger);
      if (urlVariableRefs) {
        const [nodeId, ...propertyParts] = value.slice(2, -2).trim().split('.');
        const propertyPath = propertyParts.join('.');
        urlVariableRefs.push({
          nodeId,
          propertyPath,
          value: resolved,
        });
      }
      return resolved;
    }
    const resolved = resolveVariableReferences(value, outputCache, logger);
    if (resolved !== value) {
      if (urlVariableRefs && resolved) {
        const regex = /\{\{([^}]+)\}\}/g;
        let match;
        while ((match = regex.exec(value)) !== null) {
          const [nodeId, ...propertyParts] = match[1].trim().split('.');
          const propertyPath = propertyParts.join('.');
          urlVariableRefs.push({
            nodeId,
            propertyPath,
            value: resolved,
          });
        }
      }
      return resolved;
    }
    return value;
  } else if (Array.isArray(value)) {
    return value.map((item) =>
      resolveReferencesInValue(item, outputCache, logger, urlVariableRefs),
    );
  } else if (typeof value === 'object' && value !== null) {
    const result: Record<string, any> = {};
    for (const [key, val] of Object.entries(value)) {
      result[key] = resolveReferencesInValue(
        val,
        outputCache,
        logger,
        urlVariableRefs,
      );
    }
    return result;
  }
  return value;
}

function createHttpClient(timeout: number, retryCount: number): AxiosInstance {
  const config = {
    ...DEFAULT_HTTP_CLIENT_CONFIG,
    timeout,
    retry: {
      ...DEFAULT_HTTP_CLIENT_CONFIG.retry,
      retries: retryCount,
    },
  };

  const instance = HttpClientFactory.create(config);

  if (retryCount > 0) {
    setupRetryStrategy(instance, {
      retries: retryCount,
      retryDelay: 1000,
      retryCondition: (error: any) => {
        if (!error.response) return true;
        if (error.response.status >= 500) return true;
        if (error.response.status === 429) return true;
        if (error.response.status === 408) return true;
        return false;
      },
      onRetry: (retryCount: number, error: any, requestConfig: any) => {
        logger.warn(
          `[HTTP Retry] 第${retryCount}次重试 ${requestConfig.method?.toUpperCase()} ${requestConfig.url} - 错误: ${error.message}`,
        );
      },
    });
  }

  return instance;
}

async function executeHttpRequest(
  params: HttpRequestParams,
  logger: NodeExecutionLogger,
  httpClient: AxiosInstance,
): Promise<{
  success: boolean;
  result?: {
    status: number;
    statusText: string;
    headers: Record<string, string>;
    data: string;
    duration: number;
  };
  response?: {
    status: number;
    statusText: string;
    headers: Record<string, string>;
    data: any;
  };
  error?: string;
  attemptResults: AttemptResult[];
}> {
  const { method, url, headers, body, timeout } = params;
  const attemptResults: AttemptResult[] = [];
  const startTime = Date.now();

  try {
    const requestConfig: AxiosRequestConfig = {
      method: method.toLowerCase() as any,
      url,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      timeout,
      validateStatus: () => true,
    };

    if (['post', 'put', 'patch'].includes(method.toLowerCase()) && body) {
      try {
        requestConfig.data = JSON.parse(body);
      } catch {
        requestConfig.data = body;
      }
    }

    const response = await httpClient.request(requestConfig);
    const duration = Date.now() - startTime;

    const headersObj: Record<string, string> = {};
    if (response.headers) {
      Object.entries(response.headers).forEach(([key, value]) => {
        if (value !== undefined) {
          headersObj[key] = String(value);
        }
      });
    }

    const responseData = response.data;
    const resultData =
      typeof responseData === 'object'
        ? JSON.stringify(responseData)
        : String(responseData || '');

    attemptResults.push({
      attemptNumber: 1,
      success: true,
      status: response.status,
      statusText: response.statusText,
      duration,
      timestamp: new Date(),
    });

    logger.logInfo(`${response.status} ${response.statusText} (${duration}ms)`);

    return {
      success: true,
      result: {
        status: response.status,
        statusText: response.statusText,
        headers: headersObj,
        data: resultData,
        duration,
      },
      response: {
        status: response.status,
        statusText: response.statusText,
        headers: headersObj,
        data: responseData,
      },
      attemptResults,
    };
  } catch (error: any) {
    const duration = Date.now() - startTime;
    const httpClientError = ErrorHandler.handle(error);

    attemptResults.push({
      attemptNumber: 1,
      success: false,
      error: httpClientError.message,
      duration,
      timestamp: new Date(),
    });

    logger.logWarning(`请求错误: ${httpClientError.message} (${duration}ms)`);

    return {
      success: false,
      error: httpClientError.message,
      attemptResults,
    };
  }
}

export const executeHttpNode: NodeExecutor = async (
  context: NodeExecutionContext,
): Promise<NodeExecutionResult> => {
  const logger = createNodeLogger(context);
  const { properties, outputCache, nodeIdToTextMap } = context;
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

  const logInputData: Record<string, any> = {};

  const urlVariableRefs: UrlVariableReference[] = [];

  let requestBody = '';
  if (bodyParams && Array.isArray(bodyParams) && bodyParams.length > 0) {
    const paramsObj: Record<string, any> = {};
    for (const param of bodyParams as BodyParam[]) {
      if (param.key) {
        if (param.valueType === 'fixed') {
          const fixedValue = param.fixedValue || '';
          if (typeof fixedValue === 'string') {
            const trimmed = fixedValue.trim();
            if (
              (trimmed.startsWith('[') && trimmed.endsWith(']')) ||
              (trimmed.startsWith('{') && trimmed.endsWith('}'))
            ) {
              try {
                const parsed = JSON.parse(fixedValue);
                paramsObj[param.key] = resolveReferencesInValue(
                  parsed,
                  outputCache,
                  logger,
                  urlVariableRefs,
                );
              } catch {
                paramsObj[param.key] = resolveReferencesInValue(
                  fixedValue,
                  outputCache,
                  logger,
                  urlVariableRefs,
                );
              }
            } else {
              paramsObj[param.key] = resolveReferencesInValue(
                fixedValue,
                outputCache,
                logger,
                urlVariableRefs,
              );
            }
          } else {
            paramsObj[param.key] = fixedValue;
          }
        } else if (param.sourceNodeId) {
          const nodeOutput = outputCache.get(param.sourceNodeId);
          if (nodeOutput !== undefined) {
            const value = param.sourceFieldPath
              ? getNestedValue(nodeOutput, param.sourceFieldPath)
              : nodeOutput;
            paramsObj[param.key] = value;

            const sourceNodeText =
              nodeIdToTextMap?.[param.sourceNodeId] || param.sourceNodeId;
            const fieldKey = param.sourceFieldPath
              ? `${sourceNodeText}.${param.sourceFieldPath}`
              : sourceNodeText;
            logInputData[fieldKey] = value;
          }
        }
      }
    }
    requestBody = JSON.stringify(paramsObj);
  }

  const url = resolveVariableReferences(
    rawUrl,
    outputCache,
    logger,
    urlVariableRefs,
  );

  for (const ref of urlVariableRefs) {
    const sourceNodeText = nodeIdToTextMap?.[ref.nodeId] || ref.nodeId;
    const fieldKey = ref.propertyPath
      ? `${sourceNodeText}.${ref.propertyPath}`
      : sourceNodeText;
    logInputData[fieldKey] = ref.value;
  }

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
            const value = param.sourceFieldPath
              ? getNestedValue(nodeOutput, param.sourceFieldPath)
              : nodeOutput;
            resolvedHeaders[param.key] = String(value);

            const sourceNodeText =
              nodeIdToTextMap?.[param.sourceNodeId] || param.sourceNodeId;
            const fieldKey = param.sourceFieldPath
              ? `${sourceNodeText}.${param.sourceFieldPath}`
              : sourceNodeText;
            logInputData[fieldKey] = value;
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

            const sourceNodeText =
              nodeIdToTextMap?.[param.sourceNodeId] || param.sourceNodeId;
            const fieldKey = param.sourceFieldPath
              ? `${sourceNodeText}.${param.sourceFieldPath}`
              : sourceNodeText;
            logInputData[fieldKey] = rawValue;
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

            const sourceNodeText =
              nodeIdToTextMap?.[param.sourceNodeId] || param.sourceNodeId;
            const fieldKey = param.sourceFieldPath
              ? `${sourceNodeText}.${param.sourceFieldPath}`
              : sourceNodeText;
            logInputData[fieldKey] = rawValue;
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

  const httpClient = createHttpClient(timeout, retryCount);

  const requestParams: HttpRequestParams = {
    method,
    url: finalUrl,
    headers: resolvedHeaders,
    body: requestBody,
    timeout,
    retry: retryCount,
  };

  const { success, result, response, error, attemptResults } =
    await executeHttpRequest(requestParams, logger, httpClient);

  if (success && result && response) {
    const message = `${response.status} ${response.statusText} | ${method} ${finalUrl}`;
    const isSuccessStatus = response.status >= 200 && response.status < 300;

    if (isSuccessStatus) {
      logger.logInfo(`成功`);

      await logger.logSuccess(result, message, {
        request: {
          method,
          url: finalUrl,
          headers: resolvedHeaders,
          body: requestBody || undefined,
        },
        response,
        totalAttempts: attemptResults.length,
        attemptHistory: attemptResults.map((a) => ({
          attempt: a.attemptNumber,
          status: a.status,
          statusText: a.statusText,
          error: a.error,
          duration: a.duration,
          timestamp: a.timestamp,
        })),
        inputData: logInputData,
      });
    } else {
      logger.logWarning(
        `HTTP错误状态码 ${response.status} ${response.statusText}`,
      );

      await logger.logSuccess(result, message, {
        request: {
          method,
          url: finalUrl,
          headers: resolvedHeaders,
          body: requestBody || undefined,
        },
        response,
        totalAttempts: attemptResults.length,
        attemptHistory: attemptResults.map((a) => ({
          attempt: a.attemptNumber,
          status: a.status,
          statusText: a.statusText,
          error: a.error,
          duration: a.duration,
          timestamp: a.timestamp,
        })),
        inputData: logInputData,
      });
    }

    return {
      success: true,
      outputData: result,
      logs: logger.getLogs(),
      inputData: logInputData,
    };
  }

  const errorMessage = error || '网络请求失败';
  const totalAttempts = attemptResults.length;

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
      attemptHistory: attemptResults.map((a) => ({
        attempt: a.attemptNumber,
        status: a.status,
        statusText: a.statusText,
        error: a.error,
        duration: a.duration,
        timestamp: a.timestamp,
      })),
      inputData: logInputData,
    },
  );

  return {
    success: false,
    outputData: undefined,
    error: errorMessage,
    logs: logger.getLogs(),
    inputData: logInputData,
  };
};

nodeRegistry.register({
  type: 'http-node',
  executor: executeHttpNode,
  description: 'HTTP请求节点执行器，支持GET/POST/PUT/DELETE等方法，支持重试',
});
