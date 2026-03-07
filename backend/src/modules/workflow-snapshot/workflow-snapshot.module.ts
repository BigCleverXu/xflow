import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkflowSnapshot } from './entities/workflow-snapshot.entity';
import { WorkflowVersion } from '../workflow-version/entities/workflow-version.entity';
import { Workflow } from '../workflow/entities/workflow.entity';
import { WorkflowSnapshotService } from './workflow-snapshot.service';
import { WorkflowSnapshotController } from './workflow-snapshot.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([WorkflowSnapshot, WorkflowVersion, Workflow]),
  ],
  controllers: [WorkflowSnapshotController],
  providers: [WorkflowSnapshotService],
  exports: [WorkflowSnapshotService],
})
export class WorkflowSnapshotModule {}
