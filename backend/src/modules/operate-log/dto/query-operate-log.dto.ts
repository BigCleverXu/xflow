import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsEnum,
  IsDateString,
  IsInt,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { OperateLogStatus } from '../entities/operate-log-status.enum';

export class QueryOperateLogDto {
  @ApiPropertyOptional({ description: '用户IP地址', example: '192.168.1.1' })
  @IsString()
  @IsOptional()
  userIp?: string;

  @ApiPropertyOptional({ description: '接口路径', example: '/api/users' })
  @IsString()
  @IsOptional()
  interfacePath?: string;

  @ApiPropertyOptional({ description: '操作模块', example: '用户管理' })
  @IsString()
  @IsOptional()
  module?: string;

  @ApiPropertyOptional({ description: '操作状态', enum: OperateLogStatus })
  @IsEnum(OperateLogStatus)
  @IsOptional()
  status?: OperateLogStatus;

  @ApiPropertyOptional({
    description: '开始时间',
    example: '2024-01-01T00:00:00Z',
  })
  @IsDateString()
  @IsOptional()
  startTime?: string;

  @ApiPropertyOptional({
    description: '结束时间',
    example: '2024-12-31T23:59:59Z',
  })
  @IsDateString()
  @IsOptional()
  endTime?: string;

  @ApiPropertyOptional({ description: '页码', default: 1 })
  @IsInt()
  @Min(1)
  @Type(() => Number)
  @IsOptional()
  page?: number = 1;

  @ApiPropertyOptional({ description: '每页数量', default: 10 })
  @IsInt()
  @Min(1)
  @Type(() => Number)
  @IsOptional()
  limit?: number = 10;
}
