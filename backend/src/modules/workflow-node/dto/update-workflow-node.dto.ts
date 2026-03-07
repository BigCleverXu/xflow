import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsInt,
  IsNumber,
  MaxLength,
} from 'class-validator';

export class UpdateWorkflowNodeDto {
  @ApiProperty({ description: '节点类型', maxLength: 50, required: false })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  nodeType?: string;

  @ApiProperty({ description: '节点名称', maxLength: 255, required: false })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  nodeName?: string;

  @ApiProperty({ description: '节点配置JSON', required: false })
  @IsOptional()
  nodeConfig?: Record<string, any>;

  @ApiProperty({ description: '节点顺序', required: false })
  @IsInt()
  @IsOptional()
  nodeOrder?: number;

  @ApiProperty({ description: 'X坐标位置', required: false })
  @IsNumber()
  @IsOptional()
  positionX?: number;

  @ApiProperty({ description: 'Y坐标位置', required: false })
  @IsNumber()
  @IsOptional()
  positionY?: number;
}
