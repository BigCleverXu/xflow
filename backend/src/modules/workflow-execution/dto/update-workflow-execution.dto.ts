import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { ExecutionStatus } from '../entities/workflow-execution.entity';

export class UpdateWorkflowExecutionDto {
  @ApiProperty({
    description: '执行状态',
    enum: ExecutionStatus,
    required: false,
  })
  @IsEnum(ExecutionStatus)
  @IsOptional()
  status?: ExecutionStatus;

  @ApiProperty({ description: '开始时间', required: false })
  @IsDateString()
  @IsOptional()
  startTime?: Date;

  @ApiProperty({ description: '结束时间', required: false })
  @IsDateString()
  @IsOptional()
  endTime?: Date;

  @ApiProperty({ description: '结果摘要', required: false })
  @IsString()
  @IsOptional()
  resultSummary?: string;

  @ApiProperty({ description: '错误信息', required: false })
  @IsString()
  @IsOptional()
  errorMessage?: string;
}
