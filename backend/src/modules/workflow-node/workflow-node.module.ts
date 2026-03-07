import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkflowNode } from './entities/workflow-node.entity';
import { WorkflowVersion } from '../workflow-version/entities/workflow-version.entity';
import { WorkflowNodeService } from './workflow-node.service';
import { WorkflowNodeController } from './workflow-node.controller';

@Module({
  imports: [TypeOrmModule.forFeature([WorkflowNode, WorkflowVersion])],
  controllers: [WorkflowNodeController],
  providers: [WorkflowNodeService],
  exports: [WorkflowNodeService],
})
export class WorkflowNodeModule {}
