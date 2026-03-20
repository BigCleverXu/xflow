import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsEnum,
  MaxLength,
  IsInt,
} from 'class-validator';
import { OperateLogStatus } from './operate-log-status.enum';

export class OperateLog {
  @ApiProperty({ description: '主键ID' })
  id: number;

  @ApiProperty({ description: '用户IP地址', maxLength: 45 })
  @IsString()
  @IsOptional()
  @MaxLength(45)
  userIp?: string;

  @ApiProperty({ description: '接口路径', maxLength: 255 })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  interfacePath?: string;

  @ApiProperty({ description: 'HTTP方法', maxLength: 10 })
  @IsString()
  @IsOptional()
  @MaxLength(10)
  httpMethod?: string;

  @ApiProperty({ description: '操作描述', maxLength: 500 })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;

  @ApiProperty({ description: '操作模块', maxLength: 100 })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  module?: string;

  @ApiProperty({ description: '请求参数（JSON对象）', type: 'object' })
  @IsOptional()
  requestParams?: Record<string, any>;

  @ApiProperty({ description: '返回结果摘要', type: 'object' })
  @IsOptional()
  responseSummary?: Record<string, any>;

  @ApiProperty({ description: '操作状态', enum: OperateLogStatus })
  @IsEnum(OperateLogStatus)
  status: OperateLogStatus;

  @ApiProperty({ description: '错误信息', type: 'text' })
  @IsString()
  @IsOptional()
  errorMessage?: string;

  @ApiProperty({ description: '操作时间' })
  operateTime: Date;

  @ApiProperty({ description: '执行时长（毫秒）' })
  @IsInt()
  @IsOptional()
  duration: number;
}
