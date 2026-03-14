import { Module } from '@nestjs/common';
import { WorkflowSnapshotService } from '@/modules/workflow-snapshot/workflow-snapshot.service';
import { WorkflowSnapshotController } from '@/modules/workflow-snapshot/workflow-snapshot.controller';

@Module({
  controllers: [WorkflowSnapshotController],
  providers: [WorkflowSnapshotService],
  exports: [WorkflowSnapshotService],
})
export class WorkflowSnapshotModule {}
