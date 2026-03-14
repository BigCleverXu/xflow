import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { WorkflowService } from '@/modules/workflow/workflow.service';
import { WorkflowExecutionService } from '@/modules/workflow-execution/workflow-execution.service';
import {
  WorkflowExecutionEvent,
  ExecuteWorkflowEventData,
} from '@/modules/workflow-execution/events/workflow-execution.events';
import { ExecutionStatus } from '@/modules/workflow-execution/entities/workflow-execution.entity';

@Injectable()
export class WorkflowExecutionProcessor {
  private readonly logger = new Logger(WorkflowExecutionProcessor.name);

  constructor(
    private readonly workflowService: WorkflowService,
    private readonly executionService: WorkflowExecutionService,
  ) {}

  @OnEvent(WorkflowExecutionEvent.EXECUTE)
  async handleExecuteEvent(data: ExecuteWorkflowEventData) {
    this.logger.log(
      `Starting workflow execution: executionId=${data.executionId}, workflowId=${data.workflowId}`,
    );

    try {
      const result = await this.workflowService.executeWithProgress(
        data.workflowId,
        data.versionNumber,
        data.inputVariables || {},
        data.executionId,
        data.executorId,
        data.executorName,
      );

      this.logger.log(
        `Workflow execution completed: executionId=${data.executionId}, status=${result.status}`,
      );
    } catch (error) {
      this.logger.error(
        `Workflow execution failed: executionId=${data.executionId}, error=${error.message}`,
        error.stack,
      );

      await this.executionService.updateStatus(
        data.executionId,
        ExecutionStatus.FAILED,
        undefined,
        error.message || 'Unknown error',
      );
    }
  }
}
