import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Workflow } from './entities/workflow.entity';
import { WorkflowVersion } from '../workflow-version/entities/workflow-version.entity';
import { WorkflowSnapshot } from '../workflow-snapshot/entities/workflow-snapshot.entity';
import { WorkflowExecution } from '../workflow-execution/entities/workflow-execution.entity';
import { WorkflowNodeExecutionLog } from '../workflow-execution/entities/workflow-node-execution-log.entity';
import { WorkflowService } from './workflow.service';
import { WorkflowController } from './workflow.controller';
import { WorkflowStatusHistoryModule } from '../workflow-status-history/workflow-status-history.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Workflow,
      WorkflowVersion,
      WorkflowSnapshot,
      WorkflowExecution,
      WorkflowNodeExecutionLog,
    ]),
    WorkflowStatusHistoryModule,
  ],
  controllers: [WorkflowController],
  providers: [WorkflowService],
  exports: [WorkflowService],
})
export class WorkflowModule {}
