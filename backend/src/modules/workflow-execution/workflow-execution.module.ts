import { Module } from '@nestjs/common';
import { WorkflowExecutionService } from './workflow-execution.service';
import { WorkflowExecutionController } from './workflow-execution.controller';
import { WorkflowExecutionProcessor } from './workflow-execution.processor';
import { WorkflowModule } from '../workflow/workflow.module';

@Module({
  imports: [WorkflowModule],
  controllers: [WorkflowExecutionController],
  providers: [WorkflowExecutionService, WorkflowExecutionProcessor],
  exports: [WorkflowExecutionService],
})
export class WorkflowExecutionModule {}
