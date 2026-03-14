import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  MaxLength,
  IsInt,
} from 'class-validator';
import { WorkflowExecution } from '@/modules/workflow-execution/entities/workflow-execution.entity';

export enum NodeExecutionStatus {
  STARTED = 'started',
  COMPLETED = 'completed',
  ERROR = 'error',
}

export class WorkflowNodeExecutionLog {
  @ApiProperty({ description: '日志ID', example: 'uuid-string' })
  id: string;

  @ApiProperty({ description: '执行ID', maxLength: 36 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(36)
  executionId: string;

  @ApiProperty({ description: '节点ID', maxLength: 100 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nodeId: string;

  @ApiProperty({ description: '节点类型', maxLength: 50 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  nodeType: string;

  @ApiProperty({ description: '节点名称', required: false })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  nodeText?: string;

  @ApiProperty({
    description: '执行状态',
    enum: NodeExecutionStatus,
  })
  @IsEnum(NodeExecutionStatus)
  status: NodeExecutionStatus;

  @ApiProperty({ description: '开始时间' })
  @IsString()
  startTime: string;

  @ApiProperty({ description: '结束时间', required: false })
  @IsOptional()
  @IsString()
  endTime?: string;

  @ApiProperty({ description: '输入数据', required: false })
  @IsOptional()
  inputData?: Record<string, any>;

  @ApiProperty({ description: '输出数据', required: false })
  @IsOptional()
  outputData?: Record<string, any>;

  @ApiProperty({ description: '错误信息', required: false })
  @IsString()
  @IsOptional()
  errorMessage?: string;

  @ApiProperty({ description: '执行时长(毫秒)', required: false })
  @IsOptional()
  @IsInt()
  duration?: number;

  @ApiProperty({ description: '创建时间' })
  createdAt: Date;

  @ApiProperty({ description: '所属执行记录' })
  execution?: WorkflowExecution;
}
