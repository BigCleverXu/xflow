import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkflowExecution } from './entities/workflow-execution.entity';
import { Workflow } from '../workflow/entities/workflow.entity';
import { WorkflowExecutionLog } from '../workflow-execution-log/entities/workflow-execution-log.entity';
import { WorkflowVersion } from '../workflow-version/entities/workflow-version.entity';
import { WorkflowExecutionService } from './workflow-execution.service';
import { WorkflowExecutionController } from './workflow-execution.controller';
import { WorkflowExecutionProcessor } from './workflow-execution.processor';
import { WorkflowModule } from '../workflow/workflow.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      WorkflowExecution,
      Workflow,
      WorkflowExecutionLog,
      WorkflowVersion,
    ]),
    WorkflowModule,
  ],
  controllers: [WorkflowExecutionController],
  providers: [WorkflowExecutionService, WorkflowExecutionProcessor],
  exports: [WorkflowExecutionService],
})
export class WorkflowExecutionModule {}
