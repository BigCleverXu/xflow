import { Module } from '@nestjs/common';
import { WorkflowExecutionLogService } from './workflow-execution-log.service';
import { WorkflowExecutionLogController } from './workflow-execution-log.controller';

@Module({
  controllers: [WorkflowExecutionLogController],
  providers: [WorkflowExecutionLogService],
  exports: [WorkflowExecutionLogService],
})
export class WorkflowExecutionLogModule {}
