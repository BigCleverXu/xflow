import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkflowExecutionLog } from './entities/workflow-execution-log.entity';
import { WorkflowExecution } from '../workflow-execution/entities/workflow-execution.entity';
import { WorkflowExecutionLogService } from './workflow-execution-log.service';
import { WorkflowExecutionLogController } from './workflow-execution-log.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([WorkflowExecutionLog, WorkflowExecution]),
  ],
  controllers: [WorkflowExecutionLogController],
  providers: [WorkflowExecutionLogService],
  exports: [WorkflowExecutionLogService],
})
export class WorkflowExecutionLogModule {}
