import type {
  NodeExecutor,
  NodeExecutionContext,
  NodeExecutionResult,
} from '@/modules/workflow/executors/node-executor.interface';
import { nodeRegistry } from '@/modules/workflow/executors/node-executor.registry';
import { createNodeLogger } from '@/modules/workflow/executors/utils/node-execution-logger';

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

const serializeValue = (value: any): { result: string; error?: string } => {
  if (value === null) {
    return { result: 'null' };
  }

  if (value === undefined) {
    return { result: 'undefined' };
  }

  if (typeof value === 'string') {
    return { result: value };
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return { result: String(value) };
  }

  if (typeof value === 'object') {
    try {
      return { result: JSON.stringify(value, null, 2) };
    } catch (error: any) {
      if (
        error.message?.includes('circular') ||
        error.message?.includes('Converting circular structure')
      ) {
        return {
          result: '',
          error: '数据包含循环引用，无法序列化',
        };
      }
      return {
        result: '',
        error: `序列化失败: ${error.message}`,
      };
    }
  }

  return { result: String(value) };
};

export const executeSerializeNode: NodeExecutor = async (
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

  let inputDataType = 'unknown';
  let inputValueToSerialize: any = undefined;

  if (inputValue.valueType === 'fixed') {
    inputValueToSerialize = inputValue.fixedValue;
    inputDataType = typeof inputValueToSerialize;
    logger.logInfo(`使用固定值输入，类型: ${inputDataType}`);
  } else if (inputValue.sourceNodeId) {
    const nodeOutput = outputCache.get(inputValue.sourceNodeId);
    if (nodeOutput === undefined) {
      const errorMsg = `无法获取节点 ${inputValue.sourceNodeId} 的输出数据`;
      logger.logError(errorMsg);

      await logger.logFailure(errorMsg, { error: errorMsg });

      return createResult(false, undefined, logger.getLogs(), errorMsg);
    }

    inputValueToSerialize = inputValue.sourceFieldPath
      ? getNestedValue(nodeOutput, inputValue.sourceFieldPath)
      : nodeOutput;

    inputDataType = Array.isArray(inputValueToSerialize)
      ? 'array'
      : typeof inputValueToSerialize;

    logger.logInfo(`从节点获取数据，类型: ${inputDataType}`);
  } else {
    inputValueToSerialize = context.inputData;
    inputDataType = Array.isArray(inputValueToSerialize)
      ? 'array'
      : typeof inputValueToSerialize;
    logger.logInfo(`使用输入数据，类型: ${inputDataType}`);
  }

  const { result, error } = serializeValue(inputValueToSerialize);

  if (error) {
    logger.logError(error);

    await logger.logFailure(error, {
      inputDataType,
      inputValue:
        typeof inputValueToSerialize === 'object'
          ? '[Object]'
          : String(inputValueToSerialize).substring(0, 100),
    });

    return createResult(false, undefined, logger.getLogs(), error);
  }

  const outputData = {
    outputData: result,
  };

  const logInputData: Record<string, any> = {};

  if (inputValue.valueType !== 'fixed' && inputValue.sourceNodeId) {
    const sourceNodeText =
      context.nodeIdToTextMap?.[inputValue.sourceNodeId] ||
      inputValue.sourceNodeId;
    const key = inputValue.sourceFieldPath
      ? `${sourceNodeText}.${inputValue.sourceFieldPath}`
      : sourceNodeText;
    const nodeOutput = context.outputCache.get(inputValue.sourceNodeId);
    let value: any = undefined;
    if (nodeOutput !== undefined) {
      value = inputValue.sourceFieldPath
        ? getNestedValue(nodeOutput, inputValue.sourceFieldPath)
        : nodeOutput;
    }
    logInputData[key] = value;
  }

  logger.logInfo(`序列化成功，输出长度: ${result.length} 字符`);

  await logger.logSuccess(outputData, '序列化成功', {
    inputDataType,
    outputLength: result.length,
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
  type: 'serialize-node',
  executor: executeSerializeNode,
  description: '序列化节点执行器 - 将任意类型数据转换为字符串',
});
