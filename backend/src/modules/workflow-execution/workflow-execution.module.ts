import { Module } from '@nestjs/common';
import { WorkflowExecutionService } from '@/modules/workflow-execution/workflow-execution.service';
import { WorkflowExecutionController } from '@/modules/workflow-execution/workflow-execution.controller';
import { WorkflowExecutionProcessor } from '@/modules/workflow-execution/workflow-execution.processor';
import { WorkflowModule } from '@/modules/workflow/workflow.module';

@Module({
  imports: [WorkflowModule],
  controllers: [WorkflowExecutionController],
  providers: [WorkflowExecutionService, WorkflowExecutionProcessor],
  exports: [WorkflowExecutionService],
})
export class WorkflowExecutionModule {}
