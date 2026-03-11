import { Module } from '@nestjs/common';
import { WorkflowService } from './workflow.service';
import { WorkflowController } from './workflow.controller';
import { WorkflowStatusHistoryModule } from '../workflow-status-history/workflow-status-history.module';
import { WorkflowExecutionLogModule } from '../workflow-execution-log/workflow-execution-log.module';

@Module({
  imports: [WorkflowStatusHistoryModule, WorkflowExecutionLogModule],
  controllers: [WorkflowController],
  providers: [WorkflowService],
  exports: [WorkflowService],
})
export class WorkflowModule {}
