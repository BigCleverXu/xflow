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
  @ApiProperty({ description: '响应码', example: 200 })
  code: number;

  @ApiProperty({ description: '响应消息', example: '执行成功' })
  message: string;

  @ApiProperty({
    description: '执行结果数据',
    example: {
      executionId: 'exec_xxx',
      status: 'completed',
      output: { result: 'success' },
      startTime: '2024-01-01T00:00:00.000Z',
      endTime: '2024-01-01T00:00:01.000Z',
    },
  })
  data: {
    executionId: string;
    status: string;
    output: Record<string, any>;
    startTime: string;
    endTime: string;
  };
}
