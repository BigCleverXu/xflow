import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  IsNumber,
  MaxLength,
} from 'class-validator';

export class CreateWorkflowNodeDto {
  @ApiProperty({ description: '版本ID', maxLength: 36 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(36)
  versionId: string;

  @ApiProperty({ description: '节点类型', maxLength: 50 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  nodeType: string;

  @ApiProperty({ description: '节点名称', maxLength: 255 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  nodeName: string;

  @ApiProperty({ description: '节点配置JSON', required: false })
  @IsOptional()
  nodeConfig?: Record<string, any>;

  @ApiProperty({ description: '节点顺序' })
  @IsInt()
  @IsNotEmpty()
  nodeOrder: number;

  @ApiProperty({ description: 'X坐标位置' })
  @IsNumber()
  @IsNotEmpty()
  positionX: number;

  @ApiProperty({ description: 'Y坐标位置' })
  @IsNumber()
  @IsNotEmpty()
  positionY: number;
}
