import { Module } from '@nestjs/common';
import { WorkflowVersionService } from './workflow-version.service';
import { WorkflowVersionController } from './workflow-version.controller';
import { WorkflowStatusHistoryModule } from '../workflow-status-history/workflow-status-history.module';

@Module({
  imports: [WorkflowStatusHistoryModule],
  controllers: [WorkflowVersionController],
  providers: [WorkflowVersionService],
  exports: [WorkflowVersionService],
})
export class WorkflowVersionModule {}
