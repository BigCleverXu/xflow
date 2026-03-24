import { Logger } from '@nestjs/common';
import { LogLevel } from '@/modules/workflow-execution-log/entities/workflow-execution-log.entity';
import { toTimestamp17 } from '@/common/utils/timestamp.util';

export interface WorkflowExecutionLoggerContext {
  executionId: string;
  workflowId: string;
  instanceId: string;
  versionNumber: number;
  executorId: string;
  executorName: string;
  traceId: string;
  createLog: (params: {
    logLevel: LogLevel;
    message: string;
    nodeId?: string;
    nodeType?: string;
    metadata?: Record<string, any>;
    instanceId: string;
    operatorId: string;
    source: string;
    traceId: string;
    executionTime?: number;
    tags?: string[];
    logTime?: string;
  }) => Promise<void>;
}

export interface NodeExecutionLogParams {
  nodeId: string;
  nodeType: string;
  nodeText: string;
  status: 'completed' | 'error' | 'running';
  startTime: string;
  endTime?: string;
  inputData?: any;
  outputData?: any;
  errorMessage?: string;
  createNodeExecutionLog: (params: {
    executionId: string;
    nodeId: string;
    nodeType: string;
    nodeText: string;
    status: string;
    startTime: string;
    endTime?: string;
    inputData?: any;
    outputData?: any;
    errorMessage?: string;
    duration?: number;
  }) => Promise<void>;
}

export class WorkflowExecutionLogger {
  private readonly logger = new Logger(WorkflowExecutionLogger.name);
  private readonly context: WorkflowExecutionLoggerContext;

  constructor(context: WorkflowExecutionLoggerContext) {
    this.context = context;
  }

  private async log(
    level: LogLevel,
    message: string,
    metadata?: Record<string, any>,
    options?: {
      nodeId?: string;
      nodeType?: string;
      executionTime?: number;
      source?: string;
      tags?: string[];
    },
  ): Promise<void> {
    try {
      await this.context.createLog({
        logLevel: level,
        message,
        nodeId: options?.nodeId,
        nodeType: options?.nodeType,
        metadata,
        instanceId: this.context.instanceId,
        operatorId: this.context.executorId,
        source: options?.source || options?.nodeType || 'workflow',
        traceId: this.context.traceId,
        executionTime: options?.executionTime,
        tags: options?.tags || ['workflow-execution'],
        logTime: toTimestamp17(new Date()),
      });
    } catch (err) {
      this.logger.error('记录执行日志失败:', err);
    }
  }

  async logWorkflowStart(inputData?: Record<string, any>): Promise<void> {
    await this.log(
      LogLevel.INFO,
      '工作流开始执行',
      {
        workflowId: this.context.workflowId,
        versionNumber: this.context.versionNumber,
        inputData,
        executorId: this.context.executorId,
        executorName: this.context.executorName,
      },
      {
        source: 'workflow-engine',
        tags: ['workflow-start', 'execution'],
      },
    );
  }

  async logWorkflowComplete(
    resultSummary: any,
    completedNodes: number,
    totalNodes: number,
  ): Promise<void> {
    await this.log(LogLevel.INFO, '工作流执行完成', {
      status: 'completed',
      resultSummary,
      completedNodes,
      totalNodes,
    });
  }

  async logWorkflowFailed(error: string): Promise<void> {
    await this.log(LogLevel.ERROR, `工作流执行失败: ${error}`, {
      status: 'failed',
      errorMessage: error,
    });
  }

  async logWorkflowCancelled(nodeId?: string): Promise<void> {
    await this.log(LogLevel.INFO, '工作流执行已取消', {
      status: 'cancelled',
      nodeId,
    });
  }

  async logNodeExecutionStart(
    nodeId: string,
    nodeType: string,
    nodeText: string,
  ): Promise<void> {
    await this.log(
      LogLevel.DEBUG,
      `节点 ${nodeText} 开始执行`,
      {
        nodeId,
        nodeType,
      },
      {
        nodeId,
        nodeType,
        source: nodeType,
      },
    );
  }

  async logNodeExecutionComplete(
    nodeId: string,
    nodeType: string,
    nodeText: string,
    duration: number,
    inputData: any,
    outputData: any,
  ): Promise<void> {
    await this.log(
      LogLevel.INFO,
      `节点 ${nodeText}: 执行成功`,
      {
        nodeId,
        nodeType,
        duration,
        inputData,
        outputData,
      },
      {
        nodeId,
        nodeType,
        executionTime: duration,
        source: nodeType,
      },
    );
  }

  async logNodeExecutionError(
    nodeId: string,
    nodeType: string,
    nodeText: string,
    error: string,
    duration: number,
    inputData: any,
  ): Promise<void> {
    await this.log(
      LogLevel.ERROR,
      `节点 ${nodeText}: 执行失败 | 错误: ${error}`,
      {
        nodeId,
        nodeType,
        duration,
        inputData,
        error,
      },
      {
        nodeId,
        nodeType,
        executionTime: duration,
        source: nodeType,
      },
    );
  }

  getLogExecution() {
    return async (
      level: LogLevel,
      message: string,
      nodeId?: string,
      nodeType?: string,
      metadata?: Record<string, any>,
      options?: {
        executionTime?: number;
        source?: string;
        tags?: string[];
        logTime?: string;
      },
    ) => {
      await this.log(level, message, metadata, {
        nodeId,
        nodeType,
        executionTime: options?.executionTime,
        source: options?.source,
        tags: options?.tags,
      });
    };
  }
}

export function createWorkflowLogger(
  context: WorkflowExecutionLoggerContext,
): WorkflowExecutionLogger {
  return new WorkflowExecutionLogger(context);
}
