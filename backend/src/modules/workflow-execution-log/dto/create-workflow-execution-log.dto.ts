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
  IsDate,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  LogLevel,
  LogCategory,
} from '../entities/workflow-execution-log.entity';

export class CreateWorkflowExecutionLogDto {
  @ApiProperty({ description: '工作流实例ID', maxLength: 32, required: false })
  @IsString()
  @IsOptional()
  @MaxLength(32)
  instanceId?: string;

  @ApiProperty({ description: '执行ID', maxLength: 36 })
  @IsString()
  @IsOptional()
  @MaxLength(36)
  executionId?: string;

  @ApiProperty({ description: '日志时间', required: false })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  logTime?: Date;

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
  @IsString()
  @IsOptional()
  @MaxLength(100)
  source?: string;

  @ApiProperty({ description: '追踪ID', maxLength: 64, required: false })
  @IsString()
  @IsOptional()
  @MaxLength(64)
  traceId?: string;

  @ApiProperty({ description: '日志序列号', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  sequence?: number;

  @ApiProperty({ description: '标签数组', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}
