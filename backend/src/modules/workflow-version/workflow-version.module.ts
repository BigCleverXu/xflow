import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkflowVersion } from './entities/workflow-version.entity';
import { Workflow } from '../workflow/entities/workflow.entity';
import { WorkflowSnapshot } from '../workflow-snapshot/entities/workflow-snapshot.entity';
import { WorkflowVersionService } from './workflow-version.service';
import { WorkflowVersionController } from './workflow-version.controller';
import { WorkflowStatusHistoryModule } from '../workflow-status-history/workflow-status-history.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([WorkflowVersion, Workflow, WorkflowSnapshot]),
    WorkflowStatusHistoryModule,
  ],
  controllers: [WorkflowVersionController],
  providers: [WorkflowVersionService],
  exports: [WorkflowVersionService],
})
export class WorkflowVersionModule {}
