import type {
  NodeExecutor,
  NodeExecutionContext,
  NodeExecutionResult,
} from '@/modules/workflow/executors/node-executor.interface';
import { nodeRegistry } from '@/modules/workflow/executors/node-executor.registry';
import { createNodeLogger } from '@/modules/workflow/executors/utils/node-execution-logger';

enum DataType {
  STRING = 'string',
  NUMBER = 'number',
  BOOLEAN = 'boolean',
  OBJECT = 'object',
  ARRAY = 'array',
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

const convertValueToType = (
  value: any,
  targetType: DataType,
  _varName: string,
): {
  value: any;
  success: boolean;
  originalType: string;
  convertedType: string;
} => {
  const originalType = Array.isArray(value) ? 'array' : typeof value;

  if (originalType === targetType) {
    return { value, success: true, originalType, convertedType: targetType };
  }

  try {
    let convertedValue: any = value;

    switch (targetType) {
      case DataType.STRING:
        if (typeof value === 'object' && value !== null) {
          convertedValue = JSON.stringify(value);
        } else {
          convertedValue = String(value);
        }
        break;
      case DataType.NUMBER:
        convertedValue = Number(value);
        if (isNaN(convertedValue)) {
          return {
            value,
            success: false,
            originalType,
            convertedType: targetType,
          };
        }
        break;
      case DataType.BOOLEAN:
        convertedValue = Boolean(value);
        break;
      case DataType.OBJECT:
        if (typeof value === 'string') {
          convertedValue = JSON.parse(value);
        } else {
          convertedValue = Object(value);
        }
        break;
      case DataType.ARRAY:
        if (typeof value === 'string') {
          convertedValue = JSON.parse(value);
        } else if (!Array.isArray(value)) {
          convertedValue = [value];
        }
        break;
    }

    return {
      value: convertedValue,
      success: true,
      originalType,
      convertedType: targetType,
    };
  } catch {
    return { value, success: false, originalType, convertedType: targetType };
  }
};

export const executeEndNode: NodeExecutor = async (
  context: NodeExecutionContext,
): Promise<NodeExecutionResult> => {
  const logger = createNodeLogger(context, { logInputData: false });
  const { outputFormat = 'json', outputVariables } = context.properties;

  let outputData: any = {};
  const conversionLogs: Array<{ varName: string; result: any }> = [];

  if (
    outputVariables &&
    Array.isArray(outputVariables) &&
    outputVariables.length > 0
  ) {
    outputData = {};

    for (const variable of outputVariables) {
      const varName = variable.name || variable.id;
      let value: any = undefined;

      if (variable.isFixedValue) {
        value = variable.fixedValue;
        if (
          variable.type === DataType.OBJECT ||
          variable.type === DataType.ARRAY
        ) {
          try {
            value =
              typeof variable.fixedValue === 'string'
                ? JSON.parse(variable.fixedValue)
                : variable.fixedValue;
          } catch {
            value = variable.fixedValue;
          }
        } else if (variable.type === DataType.NUMBER) {
          value = Number(variable.fixedValue);
        } else if (variable.type === DataType.BOOLEAN) {
          value =
            variable.fixedValue === 'true' || variable.fixedValue === true;
        }
      } else if (variable.sourceNodeId) {
        const nodeOutput = context.outputCache.get(variable.sourceNodeId);
        if (nodeOutput !== undefined) {
          value = variable.sourceFieldPath
            ? getNestedValue(nodeOutput, variable.sourceFieldPath)
            : nodeOutput;
        }
      } else {
        value = variable.sourceFieldPath
          ? getNestedValue(context.inputData, variable.sourceFieldPath)
          : context.inputData;
      }

      if (variable.type && value !== undefined && value !== null) {
        const conversionResult = convertValueToType(
          value,
          variable.type,
          varName,
        );
        value = conversionResult.value;

        if (conversionResult.success) {
          const convMessage = `变量 "${varName}" 类型转换成功: ${conversionResult.originalType} -> ${conversionResult.convertedType}`;
          logger.logInfo(convMessage);
        } else {
          const convMessage = `变量 "${varName}" 类型转换失败: 无法将 ${conversionResult.originalType} 转换为 ${variable.type}`;
          logger.logWarning(convMessage);
        }
      }

      outputData[varName] = value;
    }
  }

  const hasOutputVariables =
    outputVariables &&
    Array.isArray(outputVariables) &&
    outputVariables.length > 0;

  const logInputData: Record<string, any> = {};

  if (hasOutputVariables) {
    for (const variable of outputVariables) {
      if (variable.isFixedValue) {
        continue;
      }

      if (variable.sourceNodeId) {
        const sourceNodeText =
          context.nodeIdToTextMap?.[variable.sourceNodeId] ||
          variable.sourceNodeId;
        const varName = variable.name || variable.id;
        const key = `${sourceNodeText}.${varName}`;

        const nodeOutput = context.outputCache.get(variable.sourceNodeId);
        let value: any = undefined;
        if (nodeOutput !== undefined) {
          value = variable.sourceFieldPath
            ? getNestedValue(nodeOutput, variable.sourceFieldPath)
            : nodeOutput;
        }
        logInputData[key] = value;
      } else if (variable.sourceFieldPath) {
        const value = getNestedValue(
          context.inputData,
          variable.sourceFieldPath,
        );
        const varName = variable.name || variable.id;
        logInputData[varName] = value;
      }
    }
  }

  const message = logger.buildSuccessMessage('执行成功');

  await logger.logSuccess(outputData, message, {
    outputFormat,
    outputVariables: outputVariables ? outputVariables.length : 0,
    typeConversions: conversionLogs.length > 0 ? conversionLogs : undefined,
    inputData: logInputData,
  });

  return createResult(
    true,
    outputData,
    logger.getLogs(),
    undefined,
    logInputData,
  );
};

nodeRegistry.register({
  type: 'end-node',
  executor: executeEndNode,
  description: '结束节点执行器 - 处理输出变量并返回工作流结果',
});
