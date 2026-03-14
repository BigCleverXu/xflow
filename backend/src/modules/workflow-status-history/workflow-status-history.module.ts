import { Module } from '@nestjs/common';
import { WorkflowStatusHistoryService } from '@/modules/workflow-status-history/workflow-status-history.service';
import { WorkflowStatusHistoryController } from '@/modules/workflow-status-history/workflow-status-history.controller';

@Module({
  controllers: [WorkflowStatusHistoryController],
  providers: [WorkflowStatusHistoryService],
  exports: [WorkflowStatusHistoryService],
})
export class WorkflowStatusHistoryModule {}
