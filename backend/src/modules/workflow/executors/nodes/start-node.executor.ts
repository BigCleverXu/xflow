import type {
  NodeExecutor,
  NodeExecutionContext,
  NodeExecutionResult,
  NodeExecutionLogDetails,
} from '../node-executor.interface';
import { nodeRegistry } from '../node-executor.registry';
import { toTimestamp17 } from '../../../../common/utils/timestamp.util';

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
): NodeExecutionResult => ({
  success,
  outputData,
  logs,
  error,
});

export const executeStartNode: NodeExecutor = async (
  context: NodeExecutionContext,
): Promise<NodeExecutionResult> => {
  const logs: NodeExecutionResult['logs'] = [];
  const { inputVariables } = context.properties;
  const startTime = Date.now();

  let outputData: any = {};

  if (context.inputData && Object.keys(context.inputData).length > 0) {
    outputData = { ...context.inputData };
    logs.push({
      level: 'info',
      message: `从 inputData 获取输入变量: ${JSON.stringify(context.inputData)}`,
    });
  }

  if (
    inputVariables &&
    Array.isArray(inputVariables) &&
    inputVariables.length > 0
  ) {
    const missingRequired: string[] = [];

    for (const variable of inputVariables) {
      const varName = variable.name || variable.id;

      if (variable.required && outputData[varName] === undefined) {
        missingRequired.push(varName);
      }

      if (outputData[varName] === undefined && variable.value !== undefined) {
        if (
          variable.type === DataType.OBJECT ||
          variable.type === DataType.ARRAY
        ) {
          try {
            outputData[varName] =
              typeof variable.value === 'string'
                ? JSON.parse(variable.value)
                : variable.value;
          } catch {
            outputData[varName] = variable.value;
          }
        } else if (variable.type === DataType.NUMBER) {
          outputData[varName] = Number(variable.value);
        } else {
          outputData[varName] = variable.value;
        }
      }
    }

    if (missingRequired.length > 0) {
      const errorMessage = `必填变量未填值: ${missingRequired.join(', ')}`;
      logs.push({ level: 'error', message: errorMessage });

      const duration = Date.now() - startTime;
      const nodeText = context.nodeText || context.nodeId;
      const message = `开始节点 ${nodeText}: 执行失败`;
      const details: NodeExecutionLogDetails = {
        nodeId: context.nodeId,
        nodeType: context.nodeType,
        executionStatus: 'error',
        startTime: toTimestamp17(new Date(startTime)),
        duration,
        inputData: inputVariables,
        outputData: {},
        traceId: context.traceId,
        error: errorMessage,
        missingRequired,
      };

      if (context.logExecution) {
        await context.logExecution('error', message, details, duration);
      }

      return createResult(false, {}, logs, errorMessage);
    }
  } else if (Object.keys(outputData).length === 0) {
    const { data } = context.properties;
    outputData = data;
    if (typeof data === 'string' && data.trim()) {
      try {
        outputData = JSON.parse(data);
      } catch {
        outputData = data;
      }
    }
  }

  const duration = Date.now() - startTime;
  const nodeText = context.nodeText || context.nodeId;

  const message = `开始节点 ${nodeText}: 执行成功`;
  const details: NodeExecutionLogDetails = {
    nodeId: context.nodeId,
    nodeType: context.nodeType,
    executionStatus: 'completed',
    startTime: toTimestamp17(new Date(startTime)),
    duration,
    inputData: inputVariables,
    outputData: outputData,
    traceId: context.traceId,
  };

  logs.push({ level: 'info', message });

  if (context.logExecution) {
    await context.logExecution('info', message, details, duration);
  }

  return createResult(true, outputData, logs);
};

nodeRegistry.register({
  type: 'start-node',
  executor: executeStartNode,
  description: '开始节点执行器 - 处理输入变量并初始化工作流',
});
