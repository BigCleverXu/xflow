import { Module } from '@nestjs/common';
import { WorkflowStatusHistoryService } from './workflow-status-history.service';
import { WorkflowStatusHistoryController } from './workflow-status-history.controller';

@Module({
  controllers: [WorkflowStatusHistoryController],
  providers: [WorkflowStatusHistoryService],
  exports: [WorkflowStatusHistoryService],
})
export class WorkflowStatusHistoryModule {}
