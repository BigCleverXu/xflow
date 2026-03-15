import type {
  NodeExecutor,
  NodeExecutionContext,
  NodeExecutionResult,
} from '@/modules/workflow/executors/node-executor.interface';
import { nodeRegistry } from '@/modules/workflow/executors/node-executor.registry';
import { createNodeLogger } from '@/modules/workflow/executors/utils/node-execution-logger';

interface OutputTypeConfig {
  properties: OutputTypeProperty[];
}

interface OutputTypeProperty {
  id: string;
  name: string;
  type: string;
  required?: boolean;
  children?: OutputTypeProperty[];
}

const createResult = (
  success: boolean,
  outputData: any,
  logs: NodeExecutionResult['logs'],
  error?: string,
  inputData?: any,
): NodeExecutionResult => ({
  success,
  outputData,
  logs,
  error,
  inputData,
});

const getNestedValue = (obj: any, path: string): any => {
  if (!path || !obj) return obj;
  const keys = path.split('.');
  let current = obj;
  for (const key of keys) {
    if (current === null || current === undefined) return undefined;
    if (key.includes('[')) {
      const match = key.match(/^(\w+)\[(\d+)\]$/);
      if (match) {
        const [, arrayKey, index] = match;
        current = current[arrayKey]?.[parseInt(index, 10)];
      } else {
        current = current[key];
      }
    } else {
      current = current[key];
    }
  }
  return current;
};

type TargetType = 'auto' | 'string' | 'number' | 'boolean' | 'object' | 'array';

interface ParseErrorInfo {
  message: string;
  position?: { line: number; column: number };
  suggestion?: string;
}

const parseJsonWithErrorInfo = (
  str: string,
): { result: any; error?: ParseErrorInfo } => {
  try {
    return { result: JSON.parse(str) };
  } catch (error: any) {
    const errorInfo: ParseErrorInfo = {
      message: 'JSON 格式错误',
    };

    const positionMatch = error.message?.match(/position\s+(\d+)/i);
    if (positionMatch) {
      const position = parseInt(positionMatch[1], 10);
      const lines = str.substring(0, position).split('\n');
      errorInfo.position = {
        line: lines.length,
        column: lines[lines.length - 1].length + 1,
      };
    }

    if (error.message?.includes('Unexpected token')) {
      errorInfo.suggestion =
        '请检查 JSON 语法，确保字符串使用双引号，对象和数组格式正确';
    } else if (error.message?.includes('Unexpected end')) {
      errorInfo.suggestion = 'JSON 数据不完整，请检查是否缺少闭合的括号或引号';
    } else {
      errorInfo.suggestion = '请确保输入的是有效的 JSON 格式字符串';
    }

    return { result: undefined, error: errorInfo };
  }
};

const validateType = (
  value: any,
  targetType: TargetType,
): { valid: boolean; error?: string } => {
  if (targetType === 'auto') {
    return { valid: true };
  }

  const actualType = Array.isArray(value) ? 'array' : typeof value;

  switch (targetType) {
    case 'string':
      if (actualType !== 'string') {
        return {
          valid: false,
          error: `类型不匹配：期望字符串类型，实际为 ${actualType}`,
        };
      }
      break;

    case 'number':
      if (actualType !== 'number') {
        return {
          valid: false,
          error: `类型不匹配：期望数字类型，实际为 ${actualType}`,
        };
      }
      break;

    case 'boolean':
      if (actualType !== 'boolean') {
        return {
          valid: false,
          error: `类型不匹配：期望布尔类型，实际为 ${actualType}`,
        };
      }
      break;

    case 'object':
      if (actualType !== 'object' || Array.isArray(value)) {
        return {
          valid: false,
          error: `类型不匹配：期望对象类型，实际为 ${actualType === 'array' ? '数组' : actualType}`,
        };
      }
      break;

    case 'array':
      if (!Array.isArray(value)) {
        return {
          valid: false,
          error: `类型不匹配：期望数组类型，实际为 ${actualType}`,
        };
      }
      break;
  }

  return { valid: true };
};

const getTargetTypeFromConfig = (
  outputTypeConfig: OutputTypeConfig | undefined,
  outputDataType: string | undefined,
): TargetType => {
  if (outputTypeConfig && outputTypeConfig.properties?.length) {
    const type = outputTypeConfig.properties[0].type as TargetType;
    return type || 'auto';
  }
  if (outputDataType) {
    return outputDataType as TargetType;
  }
  return 'auto';
};

export const executeDeserializeNode: NodeExecutor = async (
  context: NodeExecutionContext,
): Promise<NodeExecutionResult> => {
  const logger = createNodeLogger(context, { logInputData: false });
  const { properties, outputCache } = context;
  const inputValue = properties.inputValue || {
    valueType: 'node',
    sourceNodeId: undefined,
    sourceFieldPath: undefined,
    fixedValue: undefined,
  };

  const outputTypeConfig = properties.outputTypeConfig as
    | OutputTypeConfig
    | undefined;
  const outputDataType = properties.outputDataType as string | undefined;
  const targetType = getTargetTypeFromConfig(outputTypeConfig, outputDataType);

  let inputDataType = 'unknown';
  let inputValueToDeserialize: any = undefined;

  if (inputValue.valueType === 'fixed') {
    inputValueToDeserialize = inputValue.fixedValue;
    inputDataType = typeof inputValueToDeserialize;
    logger.logInfo(`使用固定值输入，类型: ${inputDataType}`);
  } else if (inputValue.sourceNodeId) {
    const nodeOutput = outputCache.get(inputValue.sourceNodeId);
    if (nodeOutput === undefined) {
      const errorMsg = `无法获取节点 ${inputValue.sourceNodeId} 的输出数据`;
      logger.logError(errorMsg);

      await logger.logFailure(errorMsg, { error: errorMsg });

      return createResult(false, undefined, logger.getLogs(), errorMsg);
    }

    inputValueToDeserialize = inputValue.sourceFieldPath
      ? getNestedValue(nodeOutput, inputValue.sourceFieldPath)
      : nodeOutput;

    inputDataType = Array.isArray(inputValueToDeserialize)
      ? 'array'
      : typeof inputValueToDeserialize;

    logger.logInfo(`从节点获取数据，类型: ${inputDataType}`);
  } else {
    inputValueToDeserialize = context.inputData;
    inputDataType = Array.isArray(inputValueToDeserialize)
      ? 'array'
      : typeof inputValueToDeserialize;
    logger.logInfo(`使用输入数据，类型: ${inputDataType}`);
  }

  if (
    inputValueToDeserialize === null ||
    inputValueToDeserialize === undefined
  ) {
    const errorMsg = '输入数据无效：值为空或未定义';
    logger.logError(errorMsg);

    await logger.logFailure(errorMsg, {
      inputDataType,
      inputValue: String(inputValueToDeserialize),
    });

    return createResult(false, undefined, logger.getLogs(), errorMsg);
  }

  let parsedValue: any;
  let actualInputType = inputDataType;

  if (typeof inputValueToDeserialize === 'string') {
    const trimmedValue = inputValueToDeserialize.trim();

    if (
      (trimmedValue.startsWith('{') && trimmedValue.endsWith('}')) ||
      (trimmedValue.startsWith('[') && trimmedValue.endsWith(']'))
    ) {
      const { result, error } = parseJsonWithErrorInfo(trimmedValue);

      if (error) {
        let errorMsg = error.message;
        if (error.position) {
          errorMsg += `，位置：第 ${error.position.line} 行，第 ${error.position.column} 列`;
        }
        if (error.suggestion) {
          errorMsg += `。建议：${error.suggestion}`;
        }

        logger.logError(errorMsg);

        await logger.logFailure(errorMsg, {
          inputDataType,
          inputValue: trimmedValue.substring(0, 100),
          parseError: error,
        });

        return createResult(false, undefined, logger.getLogs(), errorMsg);
      }

      parsedValue = result;
      actualInputType = Array.isArray(result) ? 'array' : 'object';
      logger.logInfo(`JSON 解析成功，解析后类型: ${actualInputType}`);
    } else if (
      trimmedValue.toLowerCase() === 'true' ||
      trimmedValue.toLowerCase() === 'false'
    ) {
      parsedValue = trimmedValue.toLowerCase() === 'true';
      actualInputType = 'boolean';
      logger.logInfo(`字符串转换为布尔值: ${parsedValue}`);
    } else if (!isNaN(Number(trimmedValue)) && trimmedValue !== '') {
      parsedValue = Number(trimmedValue);
      actualInputType = 'number';
      logger.logInfo(`字符串转换为数字: ${parsedValue}`);
    } else {
      parsedValue = trimmedValue;
      actualInputType = 'string';
      logger.logInfo(`保持字符串类型`);
    }
  } else {
    parsedValue = inputValueToDeserialize;
  }

  if (targetType !== 'auto') {
    const { valid, error } = validateType(parsedValue, targetType);
    if (!valid) {
      logger.logError(error || '类型验证失败');

      await logger.logFailure(error || '类型验证失败', {
        expectedType: targetType,
        actualType: Array.isArray(parsedValue) ? 'array' : typeof parsedValue,
      });

      return createResult(false, undefined, logger.getLogs(), error);
    }
  }

  const outputData = { outputData: parsedValue };

  const outputType = Array.isArray(parsedValue) ? 'array' : typeof parsedValue;
  logger.logInfo(`反序列化成功，输出类型: ${outputType}`);

  const logInputData: Record<string, any> = {};

  if (inputValue.valueType !== 'fixed' && inputValue.sourceNodeId) {
    const sourceNodeText =
      context.nodeIdToTextMap?.[inputValue.sourceNodeId] ||
      inputValue.sourceNodeId;
    const key = inputValue.sourceFieldPath
      ? `${sourceNodeText}.${inputValue.sourceFieldPath}`
      : sourceNodeText;
    logInputData[key] = inputValueToDeserialize;
  }

  await logger.logSuccess(outputData, '反序列化成功', {
    inputDataType,
    outputType,
    targetType,
    inputData: logInputData,
  });

  return createResult(
    true,
    outputData,
    logger.getLogs(),
    undefined,
    Object.keys(logInputData).length > 0 ? logInputData : undefined,
  );
};

nodeRegistry.register({
  type: 'deserialize-node',
  executor: executeDeserializeNode,
  description: '反序列化节点执行器 - 将字符串转换为指定类型数据',
});
