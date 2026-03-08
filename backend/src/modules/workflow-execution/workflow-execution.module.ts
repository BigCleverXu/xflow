import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkflowExecution } from './entities/workflow-execution.entity';
import { Workflow } from '../workflow/entities/workflow.entity';
import { WorkflowExecutionLog } from '../workflow-execution-log/entities/workflow-execution-log.entity';
import { WorkflowExecutionService } from './workflow-execution.service';
import { WorkflowExecutionController } from './workflow-execution.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      WorkflowExecution,
      Workflow,
      WorkflowExecutionLog,
    ]),
  ],
  controllers: [WorkflowExecutionController],
  providers: [WorkflowExecutionService],
  exports: [WorkflowExecutionService],
})
export class WorkflowExecutionModule {}
