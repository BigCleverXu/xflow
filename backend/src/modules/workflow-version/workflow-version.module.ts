import { Module } from '@nestjs/common';
import { WorkflowVersionService } from '@/modules/workflow-version/workflow-version.service';
import { WorkflowVersionController } from '@/modules/workflow-version/workflow-version.controller';
import { WorkflowStatusHistoryModule } from '@/modules/workflow-status-history/workflow-status-history.module';

@Module({
  imports: [WorkflowStatusHistoryModule],
  controllers: [WorkflowVersionController],
  providers: [WorkflowVersionService],
  exports: [WorkflowVersionService],
})
export class WorkflowVersionModule {}
