import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  MaxLength,
  IsNumber,
  IsArray,
  Min,
} from 'class-validator';
import { WorkflowExecution } from '../../workflow-execution/entities/workflow-execution.entity';

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
  FATAL = 'FATAL',
}

export enum LogCategory {
  SYSTEM = 'SYSTEM',
  EXECUTION = 'EXECUTION',
  PERFORMANCE = 'PERFORMANCE',
  AUDIT = 'AUDIT',
}

export class WorkflowExecutionLog {
  @ApiProperty({ description: '日志ID', example: 'uuid-string' })
  id: string;

  @ApiProperty({ description: '工作流实例ID', maxLength: 32, required: false })
  @IsString()
  @IsOptional()
  @MaxLength(32)
  instanceId?: string;

  @ApiProperty({ description: '执行ID', maxLength: 36 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(36)
  executionId: string;

  @ApiProperty({ description: '日志时间' })
  logTime: string;

  @ApiProperty({ description: '日志级别', enum: LogLevel })
  @IsEnum(LogLevel)
  @IsNotEmpty()
  logLevel: LogLevel;

  @ApiProperty({ description: '日志消息' })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiProperty({ description: '节点ID', maxLength: 36, required: false })
  @IsString()
  @IsOptional()
  @MaxLength(36)
  nodeId?: string;

  @ApiProperty({ description: '节点类型', maxLength: 50, required: false })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  nodeType?: string;

  @ApiProperty({ description: '操作者ID', maxLength: 36, required: false })
  @IsString()
  @IsOptional()
  @MaxLength(36)
  operatorId?: string;

  @ApiProperty({ description: '元数据JSON', required: false })
  @IsOptional()
  metadata?: Record<string, any>;

  @ApiProperty({ description: '执行耗时(毫秒)', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  executionTime?: number;

  @ApiProperty({ description: '日志分类', enum: LogCategory, required: false })
  @IsOptional()
  @IsEnum(LogCategory)
  category?: LogCategory;

  @ApiProperty({ description: '日志来源', maxLength: 100, required: false })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  source?: string;

  @ApiProperty({ description: '追踪ID', maxLength: 64, required: false })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  traceId?: string;

  @ApiProperty({ description: '标签数组', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiProperty({ description: '所属执行记录' })
  execution?: WorkflowExecution;
}
