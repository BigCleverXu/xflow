import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  MaxLength,
} from 'class-validator';

export class CreateWorkflowDto {
  @ApiProperty({ description: '工作流名称', maxLength: 255 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiProperty({ description: '工作流描述', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: '创建者ID', maxLength: 36 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(36)
  creatorId: string;

  @ApiProperty({ description: '创建者名称', maxLength: 100 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  creatorName: string;
}
