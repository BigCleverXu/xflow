import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  MaxLength,
  IsEnum,
} from 'class-validator';
import { Workflow } from '@/modules/workflow/entities/workflow.entity';

export enum WorkflowVersionStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  HISTORY = 'history',
}

export class WorkflowVersion {
  @ApiProperty({ description: '版本ID', example: 'uuid-string' })
  id: string;

  @ApiProperty({ description: '工作流ID', maxLength: 36 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(36)
  workflowId: string;

  @ApiProperty({ description: '版本号' })
  @IsInt()
  @IsNotEmpty()
  versionNumber: number;

  @ApiProperty({ description: '版本描述', required: false })
  @IsString()
  @IsOptional()
  description?: string | null;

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

  @ApiProperty({
    description: '版本状态',
    enum: WorkflowVersionStatus,
    default: WorkflowVersionStatus.DRAFT,
  })
  @IsEnum(WorkflowVersionStatus)
  status: WorkflowVersionStatus;

  @ApiProperty({ description: '创建时间' })
  createdAt: Date;

  @ApiProperty({ description: '所属工作流' })
  workflow?: Workflow;
}
