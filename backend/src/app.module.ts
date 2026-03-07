import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { getDatabaseConfig } from './config/database.config';
import { WorkflowModule } from './modules/workflow/workflow.module';
import { WorkflowVersionModule } from './modules/workflow-version/workflow-version.module';
import { WorkflowSnapshotModule } from './modules/workflow-snapshot/workflow-snapshot.module';
import { WorkflowNodeModule } from './modules/workflow-node/workflow-node.module';
import { WorkflowExecutionModule } from './modules/workflow-execution/workflow-execution.module';
import { WorkflowExecutionLogModule } from './modules/workflow-execution-log/workflow-execution-log.module';
import { WorkflowStatusHistoryModule } from './modules/workflow-status-history/workflow-status-history.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: getDatabaseConfig,
      inject: [ConfigService],
    }),
    WorkflowModule,
    WorkflowVersionModule,
    WorkflowSnapshotModule,
    WorkflowNodeModule,
    WorkflowExecutionModule,
    WorkflowExecutionLogModule,
    WorkflowStatusHistoryModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
