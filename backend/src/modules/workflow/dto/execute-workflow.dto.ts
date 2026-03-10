import { ApiProperty } from '@nestjs/swagger';
import { IsObject, IsOptional } from 'class-validator';

export class ExecuteWorkflowDto {
  @ApiProperty({
    description: '执行变量',
    required: false,
    example: { var1: 'value1', var2: 'value2' },
  })
  @IsObject()
  @IsOptional()
  variables?: Record<string, any>;
}

export class ExecuteWorkflowResponseDto {
  @ApiProperty({ description: '执行ID', example: 'exec_xxx' })
  executionId: string;

  @ApiProperty({ description: '执行状态', example: 'completed' })
  status: string;

  @ApiProperty({
    description: '执行输出',
    example: { result: 'success' },
  })
  output: Record<string, any>;

  @ApiProperty({ description: '开始时间', example: '2024-01-01T00:00:00.000Z' })
  startTime: string;

  @ApiProperty({ description: '结束时间', example: '2024-01-01T00:00:01.000Z' })
  endTime: string;
}
