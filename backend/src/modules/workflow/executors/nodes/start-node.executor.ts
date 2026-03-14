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
): NodeExecutionResult => ({
  success,
  outputData,
  logs,
  error,
});

export const executeStartNode: NodeExecutor = async (
  context: NodeExecutionContext,
): Promise<NodeExecutionResult> => {
  const logger = createNodeLogger(context, {
    logInputData: false,
  });
  const { inputVariables } = context.properties;

  let outputData: any = {};

  if (context.inputData && Object.keys(context.inputData).length > 0) {
    outputData = { ...context.inputData };
    logger.logInfo(
      `从 inputData 获取输入变量: ${JSON.stringify(context.inputData)}`,
    );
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
      await logger.logFailure(errorMessage, {}, { missingRequired });

      return createResult(false, {}, logger.getLogs(), errorMessage);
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

  const message = logger.buildSuccessMessage('执行成功');
  await logger.logSuccess(outputData, message);

  return createResult(true, outputData, logger.getLogs());
};

nodeRegistry.register({
  type: 'start-node',
  executor: executeStartNode,
  description: '开始节点执行器 - 处理输入变量并初始化工作流',
});
