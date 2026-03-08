export enum WorkflowExecutionEvent {
  EXECUTE = 'workflow.execute',
  COMPLETED = 'workflow.completed',
  FAILED = 'workflow.failed',
}

export interface ExecuteWorkflowEventData {
  executionId: string;
  workflowId: string;
  versionNumber: number;
  inputVariables?: Record<string, any>;
  executorId: string;
  executorName: string;
}
