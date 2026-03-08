import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsInt, Min, Max, IsEnum, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export enum NodeExecutionStatus {
  STARTED = 'started',
  COMPLETED = 'completed',
  ERROR = 'error',
}

export class QueryExecutionLogsDto {
  @ApiProperty({ description: '页码', required: false, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiProperty({ description: '每页数量', required: false, default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @ApiProperty({
    description: '节点执行状态',
    required: false,
    enum: NodeExecutionStatus,
  })
  @IsOptional()
  @IsEnum(NodeExecutionStatus)
  status?: NodeExecutionStatus;

  @ApiProperty({ description: '节点类型', required: false })
  @IsOptional()
  @IsString()
  nodeType?: string;
}
