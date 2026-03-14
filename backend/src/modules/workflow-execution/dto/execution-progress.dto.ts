import { ApiProperty } from '@nestjs/swagger';
import { ExecutionStatus } from '@/modules/workflow-execution/entities/workflow-execution.entity';

export class ExecutionProgressDto {
  @ApiProperty({ description: '执行ID' })
  executionId: string;

  @ApiProperty({ description: '执行状态', enum: ExecutionStatus })
  status: ExecutionStatus;

  @ApiProperty({ description: '当前执行节点ID', required: false })
  currentNodeId?: string;

  @ApiProperty({ description: '上一个执行节点ID', required: false })
  previousNodeId?: string;

  @ApiProperty({ description: '当前执行节点名称', required: false })
  currentNodeText?: string;

  @ApiProperty({ description: '已完成节点数' })
  completedNodes: number;

  @ApiProperty({ description: '总节点数' })
  totalNodes: number;

  @ApiProperty({ description: '执行进度百分比(0-100)' })
  percentage: number;

  @ApiProperty({ description: '开始时间', required: false })
  startTime?: string;

  @ApiProperty({ description: '结束时间', required: false })
  endTime?: string;

  @ApiProperty({ description: '错误信息', required: false })
  errorMessage?: string;
}
