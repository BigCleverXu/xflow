import type {
  NodeExecutor,
  NodeExecutionContext,
  NodeExecutionResult,
} from '@/modules/workflow/executors/node-executor.interface';
import { nodeRegistry } from '@/modules/workflow/executors/node-executor.registry';
import { createNodeLogger } from '@/modules/workflow/executors/utils/node-execution-logger';

type DelayUnit = 'milliseconds' | 'seconds' | 'minutes';

export const executeDelayNode: NodeExecutor = async (
  context: NodeExecutionContext,
): Promise<NodeExecutionResult> => {
  const logger = createNodeLogger(context);
  const { timeout, units = 'milliseconds' } = context.properties;

  const delayValue: number = timeout ?? 1000;

  let delayMs: number;
  let unitLabel: string;

  switch (units as DelayUnit) {
    case 'seconds':
      delayMs = delayValue * 1000;
      unitLabel = '秒';
      break;
    case 'minutes':
      delayMs = delayValue * 60000;
      unitLabel = '分钟';
      break;
    case 'milliseconds':
    default:
      delayMs = delayValue;
      unitLabel = '毫秒';
  }

  await new Promise((resolve) => setTimeout(resolve, delayMs));

  const message = logger.buildSuccessMessage(
    '执行成功',
    `延迟时间: ${delayValue}${unitLabel} (${delayMs}ms)`,
  );

  await logger.logSuccess(context.inputData, message, {
    config: {
      timeout: delayValue,
      unit: unitLabel,
      actualDelayMs: delayMs,
    },
  });

  return {
    success: true,
    outputData: context.inputData,
    logs: logger.getLogs(),
  };
};

nodeRegistry.register({
  type: 'delay-node',
  executor: executeDelayNode,
  description: '延迟节点执行器：支持毫秒、秒、分钟单位的延迟',
});
