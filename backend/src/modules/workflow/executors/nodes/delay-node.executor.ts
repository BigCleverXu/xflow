import type {
  NodeExecutor,
  NodeExecutionContext,
  NodeExecutionResult,
  NodeExecutionLog,
  NodeExecutionLogDetails,
} from '../node-executor.interface';
import { nodeRegistry } from '../node-executor.registry';
import { toTimestamp17 } from '../../../../common/utils/timestamp.util';

type DelayUnit = 'milliseconds' | 'seconds' | 'minutes';

export const executeDelayNode: NodeExecutor = async (
  context: NodeExecutionContext,
): Promise<NodeExecutionResult> => {
  const logs: NodeExecutionLog[] = [];
  const startTime = Date.now();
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

  const duration = Date.now() - startTime;
  const nodeText = context.nodeText || context.nodeId;

  const message = `延迟节点 ${nodeText}: 执行成功 | 延迟时间: ${delayValue}${unitLabel} (${delayMs}ms)`;
  const details: NodeExecutionLogDetails = {
    nodeId: context.nodeId,
    nodeType: context.nodeType,
    executionStatus: 'completed',
    startTime: toTimestamp17(new Date(startTime)),
    duration,
    inputData: context.inputData,
    outputData: context.inputData,
    traceId: context.traceId,
    config: {
      timeout: delayValue,
      unit: unitLabel,
      actualDelayMs: delayMs,
    },
  };

  logs.push({
    level: 'info',
    message,
    timestamp: new Date(),
  });

  if (context.logExecution) {
    await context.logExecution('info', message, details, duration);
  }

  return {
    success: true,
    outputData: context.inputData,
    logs,
  };
};

nodeRegistry.register({
  type: 'delay-node',
  executor: executeDelayNode,
  description: '延迟节点执行器：支持毫秒、秒、分钟单位的延迟',
});
