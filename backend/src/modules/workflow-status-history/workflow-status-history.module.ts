import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkflowStatusHistory } from './entities/workflow-status-history.entity';
import { Workflow } from '../workflow/entities/workflow.entity';
import { WorkflowStatusHistoryService } from './workflow-status-history.service';
import { WorkflowStatusHistoryController } from './workflow-status-history.controller';

@Module({
  imports: [TypeOrmModule.forFeature([WorkflowStatusHistory, Workflow])],
  controllers: [WorkflowStatusHistoryController],
  providers: [WorkflowStatusHistoryService],
  exports: [WorkflowStatusHistoryService],
})
export class WorkflowStatusHistoryModule {}
