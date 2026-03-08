import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  MaxLength,
} from 'class-validator';
import { LogLevel } from '../entities/workflow-execution-log.entity';

export class CreateWorkflowExecutionLogDto {
  @ApiProperty({ description: '执行ID', maxLength: 36 })
  @IsString()
  @IsOptional()
  @MaxLength(36)
  executionId?: string;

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
}
