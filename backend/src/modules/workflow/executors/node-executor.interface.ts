export type ExecutorLogLevel = 'info' | 'warning' | 'error' | 'debug';

export type ExecutionStatus = 'completed' | 'error' | 'running';

export interface NodeExecutionLogDetails {
  nodeId: string;
  nodeType: string;
  executionStatus: ExecutionStatus;
  startTime: string;
  duration: number;
  inputData: any;
  outputData: any;
  traceId?: string;
  [key: string]: any;
}

export interface NodeExecutionContext {
  nodeId: string;
  nodeType: string;
  nodeText: string;
  properties: Record<string, any>;
  inputData: any;
  traceId?: string;
  outputCache: Map<string, any>;
  nodeIdToTextMap?: Record<string, string>;
  logExecution?: (
    level: ExecutorLogLevel,
    message: string,
    details: NodeExecutionLogDetails,
    duration?: number,
  ) => Promise<void>;
}

export interface NodeExecutionLog {
  level: ExecutorLogLevel;
  message: string;
  timestamp?: Date;
}

export interface NodeExecutionResult {
  success: boolean;
  outputData: any;
  inputData?: any;
  error?: string;
  logs: NodeExecutionLog[];
}

export type NodeExecutor = (
  context: NodeExecutionContext,
) => Promise<NodeExecutionResult>;

export interface NodeRegistryItem {
  type: string;
  executor: NodeExecutor;
  description?: string;
}

export interface NodeRegistry {
  register(item: NodeRegistryItem): void;
  getExecutor(type: string): NodeExecutor | undefined;
  getAllTypes(): string[];
  getDescription?(type: string): string | undefined;
}
