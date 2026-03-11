import { Module } from '@nestjs/common';
import { WorkflowSnapshotService } from './workflow-snapshot.service';
import { WorkflowSnapshotController } from './workflow-snapshot.controller';

@Module({
  controllers: [WorkflowSnapshotController],
  providers: [WorkflowSnapshotService],
  exports: [WorkflowSnapshotService],
})
export class WorkflowSnapshotModule {}
