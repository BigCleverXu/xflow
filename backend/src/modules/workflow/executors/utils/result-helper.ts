import type { NodeExecutionResult } from '@/modules/workflow/executors/node-executor.interface';

export function createSuccessResult(
  outputData: any,
  logs: NodeExecutionResult['logs'],
  inputData?: any,
): NodeExecutionResult {
  return {
    success: true,
    outputData,
    logs,
    inputData,
  };
}

export function createFailureResult(
  error: string,
  logs: NodeExecutionResult['logs'],
  outputData?: any,
): NodeExecutionResult {
  return {
    success: false,
    outputData,
    error,
    logs,
  };
}
