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

interface OutputVariable {
  id: string;
  name?: string;
  type: DataType;
  isFixedValue?: boolean;
  fixedValue?: any;
  sourceNodeId?: string;
  sourceFieldPath?: string;
  children?: OutputVariable[];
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

const getSourceValue = (
  variable: OutputVariable,
  context: NodeExecutionContext,
): any => {
  if (variable.sourceNodeId) {
    const nodeOutput = context.outputCache.get(variable.sourceNodeId);
    if (nodeOutput !== undefined) {
      return variable.sourceFieldPath
        ? getNestedValue(nodeOutput, variable.sourceFieldPath)
        : nodeOutput;
    }
  } else if (variable.sourceFieldPath) {
    return getNestedValue(context.inputData, variable.sourceFieldPath);
  }
  return context.inputData;
};

const applyFixedValue = (variable: OutputVariable): any => {
  if (variable.isFixedValue) {
    let value = variable.fixedValue;
    if (variable.type === DataType.OBJECT || variable.type === DataType.ARRAY) {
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
      value = variable.fixedValue === 'true' || variable.fixedValue === true;
    }
    return value;
  }
  return undefined;
};

const processVariableRecursive = (
  variable: OutputVariable,
  context: NodeExecutionContext,
): any => {
  if (variable.children && variable.children.length > 0) {
    const result: Record<string, any> = {};
    for (const child of variable.children) {
      if (child.children && child.children.length > 0) {
        result[child.name || child.id] = processVariableRecursive(
          child,
          context,
        );
      } else {
        const childValue = applyFixedValue(child);
        if (childValue === undefined) {
          const sourceValue = getSourceValue(child, context);
          result[child.name || child.id] = sourceValue;
        } else {
          result[child.name || child.id] = childValue;
        }
      }
    }
    return result;
  }

  const fixedValue = applyFixedValue(variable);
  if (fixedValue !== undefined) {
    return fixedValue;
  }

  return getSourceValue(variable, context);
};

const collectVariablesForLogging = (
  variable: OutputVariable,
  context: NodeExecutionContext,
  logInputData: Record<string, any>,
  parentKey?: string,
): void => {
  if (variable.children && variable.children.length > 0) {
    for (const child of variable.children) {
      if (child.children && child.children.length > 0) {
        collectVariablesForLogging(child, context, logInputData, parentKey);
      } else if (!child.isFixedValue) {
        const childName = child.name || child.id;
        const fullKey = parentKey ? `${parentKey}.${childName}` : childName;

        if (child.sourceNodeId) {
          const sourceNodeText =
            context.nodeIdToTextMap?.[child.sourceNodeId] || child.sourceNodeId;
          const key = `${sourceNodeText}.${fullKey}`;
          const nodeOutput = context.outputCache.get(child.sourceNodeId);
          let value: any = undefined;
          if (nodeOutput !== undefined) {
            value = child.sourceFieldPath
              ? getNestedValue(nodeOutput, child.sourceFieldPath)
              : nodeOutput;
          }
          logInputData[key] = value;
        } else if (child.sourceFieldPath) {
          const value = getNestedValue(
            context.inputData,
            child.sourceFieldPath,
          );
          logInputData[fullKey] = value;
        }
      }
    }
  } else if (!variable.isFixedValue) {
    const varName = variable.name || variable.id;

    if (variable.sourceNodeId) {
      const sourceNodeText =
        context.nodeIdToTextMap?.[variable.sourceNodeId] ||
        variable.sourceNodeId;
      const key = parentKey
        ? `${sourceNodeText}.${parentKey}.${varName}`
        : `${sourceNodeText}.${varName}`;

      const nodeOutput = context.outputCache.get(variable.sourceNodeId);
      let value: any = undefined;
      if (nodeOutput !== undefined) {
        value = variable.sourceFieldPath
          ? getNestedValue(nodeOutput, variable.sourceFieldPath)
          : nodeOutput;
      }
      logInputData[key] = value;
    } else if (variable.sourceFieldPath) {
      const value = getNestedValue(context.inputData, variable.sourceFieldPath);
      logInputData[parentKey ? `${parentKey}.${varName}` : varName] = value;
    }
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

      if (variable.children && variable.children.length > 0) {
        outputData[varName] = processVariableRecursive(variable, context);
      } else {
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
  }

  const hasOutputVariables =
    outputVariables &&
    Array.isArray(outputVariables) &&
    outputVariables.length > 0;

  const logInputData: Record<string, any> = {};

  if (hasOutputVariables) {
    for (const variable of outputVariables) {
      collectVariablesForLogging(variable, context, logInputData);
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
