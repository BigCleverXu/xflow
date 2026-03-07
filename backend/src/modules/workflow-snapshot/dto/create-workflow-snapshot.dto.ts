import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsObject,
  MaxLength,
  IsOptional,
} from 'class-validator';

export class CreateWorkflowSnapshotDto {
  @ApiProperty({
    description: '版本ID（草稿快照时可选）',
    maxLength: 36,
    required: false,
  })
  @IsString()
  @IsOptional()
  @MaxLength(36)
  versionId?: string;

  @ApiProperty({ description: '工作流ID', maxLength: 36 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(36)
  workflowId: string;

  @ApiProperty({ description: '工作流定义JSON' })
  @IsObject()
  @IsNotEmpty()
  definition: Record<string, any>;
}
