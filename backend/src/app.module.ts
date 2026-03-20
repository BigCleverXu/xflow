import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from '@/prisma/prisma.module';
import { CommonModule } from '@/common/common.module';
import { WorkflowModule } from '@/modules/workflow/workflow.module';
import { WorkflowVersionModule } from '@/modules/workflow-version/workflow-version.module';
import { WorkflowSnapshotModule } from '@/modules/workflow-snapshot/workflow-snapshot.module';
import { WorkflowExecutionModule } from '@/modules/workflow-execution/workflow-execution.module';
import { WorkflowExecutionLogModule } from '@/modules/workflow-execution-log/workflow-execution-log.module';
import { WorkflowStatusHistoryModule } from '@/modules/workflow-status-history/workflow-status-history.module';
import { OperateLogModule } from '@/modules/operate-log/operate-log.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    EventEmitterModule.forRoot(),
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: parseInt(process.env.THROTTLER_TTL ?? '60000'),
        limit: parseInt(process.env.THROTTLER_LIMIT ?? '100'),
      },
      {
        name: 'strict',
        ttl: parseInt(process.env.THROTTLER_TTL ?? '60000'),
        limit: parseInt(process.env.THROTTLER_STRICT_LIMIT ?? '10'),
      },
    ]),
    PrismaModule,
    CommonModule,
    WorkflowModule,
    WorkflowVersionModule,
    WorkflowSnapshotModule,
    WorkflowExecutionModule,
    WorkflowExecutionLogModule,
    WorkflowStatusHistoryModule,
    OperateLogModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
