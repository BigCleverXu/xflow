import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  IsEnum,
  MaxLength,
  IsObject,
  IsBoolean,
} from 'class-validator';
import { Workflow } from '@/modules/workflow/entities/workflow.entity';

export enum ExecutionStatus {
  PENDING = 'pending',
  RUNNING = 'running',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

export class WorkflowExecution {
  @ApiProperty({ description: '执行ID', example: 'uuid-string' })
  id: string;

  @ApiProperty({ description: '工作流ID', maxLength: 36 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(36)
  workflowId: string;

  @ApiProperty({ description: '版本号' })
  @IsInt()
  @IsNotEmpty()
  versionNumber: number;

  @ApiProperty({
    description: '执行状态',
    enum: ExecutionStatus,
    default: ExecutionStatus.PENDING,
  })
  @IsEnum(ExecutionStatus)
  status: ExecutionStatus;

  @ApiProperty({ description: '开始时间', required: false })
  @IsOptional()
  @IsString()
  startTime?: string;

  @ApiProperty({ description: '结束时间', required: false })
  @IsOptional()
  @IsString()
  endTime?: string;

  @ApiProperty({ description: '执行者ID', maxLength: 36 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(36)
  executorId: string;

  @ApiProperty({ description: '执行者名称', maxLength: 100 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  executorName: string;

  @ApiProperty({ description: '结果摘要', required: false })
  @IsString()
  @IsOptional()
  resultSummary?: string;

  @ApiProperty({ description: '错误信息', required: false })
  @IsString()
  @IsOptional()
  errorMessage?: string;

  @ApiProperty({ description: '当前执行节点ID', required: false })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  currentNodeId?: string;

  @ApiProperty({ description: '上一个执行节点ID', required: false })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  previousNodeId?: string;

  @ApiProperty({ description: '当前执行节点名称', required: false })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  currentNodeText?: string;

  @ApiProperty({ description: '已完成节点数', default: 0 })
  @IsInt()
  @IsOptional()
  completedNodes?: number;

  @ApiProperty({ description: '总节点数', default: 0 })
  @IsInt()
  @IsOptional()
  totalNodes?: number;

  @ApiProperty({ description: '输入变量', required: false })
  @IsObject()
  @IsOptional()
  inputVariables?: Record<string, any>;

  @ApiProperty({ description: '是否跳过发布检查', default: false })
  @IsBoolean()
  @IsOptional()
  skipPublishCheck?: boolean;

  @ApiProperty({ description: '创建时间' })
  createdAt: Date;

  @ApiProperty({ description: '所属工作流' })
  workflow?: Workflow;
}
