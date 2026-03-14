import type {
  ExecutorLogLevel,
  ExecutionStatus,
  NodeExecutionLog,
  NodeExecutionLogDetails,
  NodeExecutionContext,
} from '@/modules/workflow/executors/node-executor.interface';
import { toTimestamp17 } from '@/common/utils/timestamp.util';

export interface NodeExecutionLoggerOptions {
  logInputData?: boolean;
  logOutputData?: boolean;
}

export interface NodeExecutionLoggerContext {
  nodeId: string;
  nodeType: string;
  nodeText: string;
  traceId?: string;
  startTime: number;
  inputData: any;
  logExecution?: NodeExecutionContext['logExecution'];
}

export class NodeExecutionLogger {
  private logs: NodeExecutionLog[] = [];
  private readonly context: NodeExecutionLoggerContext;
  private readonly options: NodeExecutionLoggerOptions;

  constructor(
    context: NodeExecutionLoggerContext,
    options: NodeExecutionLoggerOptions = {},
  ) {
    this.context = context;
    this.options = {
      logInputData: true,
      logOutputData: true,
      ...options,
    };
  }

  getLogs(): NodeExecutionLog[] {
    return this.logs;
  }

  private createLogEntry(
    level: ExecutorLogLevel,
    message: string,
  ): NodeExecutionLog {
    return {
      level,
      message,
      timestamp: new Date(),
    };
  }

  private buildDetails(
    executionStatus: ExecutionStatus,
    outputData: any,
    duration: number,
    extra?: Record<string, any>,
  ): NodeExecutionLogDetails {
    const formattedInputData = this.options.logInputData
      ? this.formatInputData(this.context.inputData)
      : undefined;
    const details: NodeExecutionLogDetails = {
      nodeId: this.context.nodeId,
      nodeType: this.context.nodeType,
      executionStatus,
      startTime: toTimestamp17(new Date(this.context.startTime)),
      duration,
      inputData: formattedInputData,
      outputData: this.options.logOutputData ? outputData : undefined,
      traceId: this.context.traceId,
      ...extra,
    };
    return details;
  }

  private async persistLog(
    level: ExecutorLogLevel,
    message: string,
    details: NodeExecutionLogDetails,
    duration: number,
  ): Promise<void> {
    if (this.context.logExecution) {
      await this.context.logExecution(level, message, details, duration);
    }
  }

  log(level: ExecutorLogLevel, message: string): NodeExecutionLog {
    const entry = this.createLogEntry(level, message);
    this.logs.push(entry);
    return entry;
  }

  logDebug(message: string): NodeExecutionLog {
    return this.log('debug', message);
  }

  logWarning(message: string): NodeExecutionLog {
    return this.log('warning', message);
  }

  logInfo(message: string): NodeExecutionLog {
    return this.log('info', message);
  }

  logError(message: string): NodeExecutionLog {
    return this.log('error', message);
  }

  async logSuccess(
    outputData: any,
    message: string,
    extra?: Record<string, any>,
  ): Promise<void> {
    const duration = Date.now() - this.context.startTime;
    const details = this.buildDetails('completed', outputData, duration, extra);

    this.logInfo(message);
    await this.persistLog('info', message, details, duration);
  }

  async logFailure(
    error: string,
    outputData?: any,
    extra?: Record<string, any>,
  ): Promise<void> {
    const duration = Date.now() - this.context.startTime;
    const details = this.buildDetails('error', outputData, duration, {
      error,
      ...extra,
    });

    this.logError(error);
    await this.persistLog('error', error, details, duration);
  }

  getDuration(): number {
    return Date.now() - this.context.startTime;
  }

  getNodeText(): string {
    return this.context.nodeText || this.context.nodeId;
  }

  buildSuccessMessage(action: string, details?: string): string {
    const nodeText = this.getNodeText();
    const detailPart = details ? ` | ${details}` : '';
    return `${this.getNodeTypeLabel()} ${nodeText}: ${action}${detailPart}`;
  }

  buildErrorMessage(action: string, error: string): string {
    const nodeText = this.getNodeText();
    return `${this.getNodeTypeLabel()} ${nodeText}: ${action} | 错误: ${error}`;
  }

  private getNodeTypeLabel(): string {
    const typeLabels: Record<string, string> = {
      'start-node': '开始节点',
      'end-node': '结束节点',
      'condition-node': '条件判断节点',
      'switch-node': '开关节点',
      'http-node': 'HTTP请求节点',
      'delay-node': '延迟节点',
    };
    return typeLabels[this.context.nodeType] || this.context.nodeType;
  }

  private flattenObject(
    obj: any,
    prefix: string = '',
    result: Record<string, any> = {},
  ): Record<string, any> {
    if (obj === null || obj === undefined) {
      return result;
    }

    if (typeof obj !== 'object' || Array.isArray(obj)) {
      if (prefix) {
        result[prefix] = obj;
      }
      return result;
    }

    for (const key of Object.keys(obj)) {
      const newKey = prefix ? `${prefix}.${key}` : key;
      const value = obj[key];

      if (value === null || value === undefined) {
        result[newKey] = value;
      } else if (typeof value === 'object' && !Array.isArray(value)) {
        this.flattenObject(value, newKey, result);
      } else {
        result[newKey] = value;
      }
    }

    return result;
  }

  formatInputData(data: any): Record<string, any> {
    if (data === null || data === undefined) {
      return {};
    }

    if (typeof data !== 'object') {
      return { [this.getNodeText()]: data };
    }

    const flattened = this.flattenObject(data);
    const nodeText = this.getNodeText();
    const result: Record<string, any> = {};

    for (const key of Object.keys(flattened)) {
      result[`${nodeText}.${key}`] = flattened[key];
    }

    return result;
  }
}

export function createNodeLogger(
  context: NodeExecutionContext,
  options?: NodeExecutionLoggerOptions,
): NodeExecutionLogger {
  return new NodeExecutionLogger(
    {
      nodeId: context.nodeId,
      nodeType: context.nodeType,
      nodeText: context.nodeText,
      traceId: context.traceId,
      startTime: Date.now(),
      inputData: context.inputData,
      logExecution: context.logExecution,
    },
    options,
  );
}
