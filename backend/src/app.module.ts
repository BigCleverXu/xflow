import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { PrismaModule } from '@/prisma/prisma.module';
import { CommonModule } from '@/common/common.module';
import { WorkflowModule } from '@/modules/workflow/workflow.module';
import { WorkflowVersionModule } from '@/modules/workflow-version/workflow-version.module';
import { WorkflowSnapshotModule } from '@/modules/workflow-snapshot/workflow-snapshot.module';
import { WorkflowExecutionModule } from '@/modules/workflow-execution/workflow-execution.module';
import { WorkflowExecutionLogModule } from '@/modules/workflow-execution-log/workflow-execution-log.module';
import { WorkflowStatusHistoryModule } from '@/modules/workflow-status-history/workflow-status-history.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    EventEmitterModule.forRoot(),
    PrismaModule,
    CommonModule,
    WorkflowModule,
    WorkflowVersionModule,
    WorkflowSnapshotModule,
    WorkflowExecutionModule,
    WorkflowExecutionLogModule,
    WorkflowStatusHistoryModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
