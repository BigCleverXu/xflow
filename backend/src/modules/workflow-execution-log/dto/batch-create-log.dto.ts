import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsArray,
  ValidateNested,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CreateWorkflowExecutionLogDto } from './create-workflow-execution-log.dto';

export class BatchCreateLogDto {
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

  @ApiProperty({
    description: '日志数组',
    type: [CreateWorkflowExecutionLogDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateWorkflowExecutionLogDto)
  logs: CreateWorkflowExecutionLogDto[];
}
