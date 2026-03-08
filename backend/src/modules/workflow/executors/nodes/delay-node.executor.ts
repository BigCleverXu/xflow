import type {
  NodeExecutor,
  NodeExecutionContext,
  NodeExecutionResult,
  NodeExecutionLog,
} from '../node-executor.interface';
import { nodeRegistry } from '../node-executor.registry';

type DelayUnit = 'milliseconds' | 'seconds' | 'minutes';

export const executeDelayNode: NodeExecutor = async (
  context: NodeExecutionContext,
): Promise<NodeExecutionResult> => {
  const logs: NodeExecutionLog[] = [];
  const startTime = Date.now();
  const { delay, timeout, units = 'milliseconds' } = context.properties;

  let delayValue: number;
  if (delay !== undefined) {
    delayValue = delay;
  } else if (timeout !== undefined) {
    delayValue = timeout;
    logs.push({
      level: 'warning',
      message: `警告: 延迟节点使用了 'timeout' 属性配置延迟时间，建议迁移到 'delay' 属性以避免与执行超时混淆`,
      timestamp: new Date(),
    });
  } else {
    delayValue = 1000;
  }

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
  const message = `延迟节点 ${context.nodeText}: 执行成功 | 延迟时间: ${delayValue}${unitLabel} (${delayMs}ms) | 实际耗时: ${duration}ms`;

  logs.push({
    level: 'info',
    message,
    timestamp: new Date(),
  });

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
