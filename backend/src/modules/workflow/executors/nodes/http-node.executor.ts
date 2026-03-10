import type {
  NodeExecutor,
  NodeExecutionContext,
  NodeExecutionResult,
  NodeExecutionLog,
  NodeExecutionLogDetails,
} from '../node-executor.interface';
import { nodeRegistry } from '../node-executor.registry';
import { toTimestamp17 } from '../../../../common/utils/timestamp.util';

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
  logs: NodeExecutionLog[],
): string {
  const regex = /\{\{([^}]+)\}\}/g;
  return template.replace(regex, (match, ref) => {
    const [nodeId, ...propertyParts] = ref.trim().split('.');
    const propertyPath = propertyParts.join('.');

    logs.push({
      level: 'debug',
      message: `正在解析变量引用: ${match}, 节点ID: ${nodeId}, 属性路径: ${propertyPath || '无'}`,
    });

    const nodeOutput = outputCache.get(nodeId);
    if (nodeOutput === undefined) {
      const errorMsg = `无法解析变量引用 ${match}: 节点 ${nodeId} 的输出不存在`;
      logs.push({
        level: 'error',
        message: errorMsg,
      });
      return '';
    }

    if (propertyPath) {
      const value = getNestedValue(nodeOutput, propertyPath);
      if (value === undefined) {
        const errorMsg = `无法解析变量引用 ${match}: 属性 ${propertyPath} 不存在`;
        logs.push({
          level: 'warning',
          message: errorMsg,
        });
        return '';
      }
      const stringValue = String(value);
      logs.push({
        level: 'debug',
        message: `变量引用 ${match} 解析成功: ${stringValue} (类型: ${typeof value})`,
      });
      return stringValue;
    }

    const stringValue = String(nodeOutput);
    logs.push({
      level: 'debug',
      message: `变量引用 ${match} 解析成功: ${stringValue} (类型: ${typeof nodeOutput})`,
    });
    return stringValue;
  });
}

export const executeHttpNode: NodeExecutor = async (
  context: NodeExecutionContext,
): Promise<NodeExecutionResult> => {
  const logs: NodeExecutionLog[] = [];
  const { nodeText, properties, outputCache } = context;
  const {
    method = 'GET',
    url: rawUrl = HTTP_DEFAULTS.url,
    headers = '{}',
    timeout = HTTP_DEFAULTS.timeout,
    bodyParams,
    headerParams,
    authParams,
  } = properties;

  const startTime = Date.now();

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

  const url = resolveVariableReferences(rawUrl, outputCache, logs);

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
      logs,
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
            logs,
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

  let finalUrl = url;
  if (Object.keys(authQueryParams).length > 0) {
    const queryString = new URLSearchParams(authQueryParams).toString();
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

    const duration = Date.now() - startTime;
    const result = {
      status: response.status,
      statusText: response.statusText,
      headers: headersObj,
      data: responseData,
      duration,
    };

    clearTimeout(timeoutId);

    const executionStatus = response.ok ? 'completed' : 'error';
    const message = `HTTP请求节点 ${nodeText}: ${response.status} ${response.statusText} | ${method} ${finalUrl}`;
    const details: NodeExecutionLogDetails = {
      nodeId: context.nodeId,
      nodeType: context.nodeType,
      executionStatus,
      startTime: toTimestamp17(new Date(startTime)),
      duration,
      inputData: context.inputData,
      outputData: result,
      traceId: context.traceId,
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
    };

    if (response.ok) {
      logs.push({ level: 'info', message });
      if (context.logExecution) {
        await context.logExecution('info', message, details, duration);
      }
    } else {
      logs.push({ level: 'error', message });
      if (context.logExecution) {
        await context.logExecution('error', message, details, duration);
      }
    }

    return {
      success: response.ok,
      outputData: result,
      logs,
    };
  } catch (error) {
    clearTimeout(timeoutId);
    const errorMessage = error instanceof Error ? error.message : String(error);
    const duration = Date.now() - startTime;

    const message = `HTTP请求节点 ${nodeText}: 请求失败 | ${method} ${finalUrl} | 错误: ${errorMessage}`;
    const details: NodeExecutionLogDetails = {
      nodeId: context.nodeId,
      nodeType: context.nodeType,
      executionStatus: 'error',
      startTime: toTimestamp17(new Date(startTime)),
      duration,
      inputData: context.inputData,
      outputData: { error: errorMessage },
      traceId: context.traceId,
      request: {
        method,
        url: finalUrl,
        headers: resolvedHeaders,
        body: requestBody || undefined,
      },
    };

    logs.push({ level: 'error', message });

    if (context.logExecution) {
      await context.logExecution('error', message, details, duration);
    }

    return {
      success: false,
      outputData: undefined,
      error: errorMessage,
      logs,
    };
  }
};

nodeRegistry.register({
  type: 'http-node',
  executor: executeHttpNode,
  description: 'HTTP请求节点执行器，支持GET/POST/PUT/DELETE等方法',
});
