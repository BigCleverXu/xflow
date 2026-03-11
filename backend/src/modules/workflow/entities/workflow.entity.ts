import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsInt,
  MaxLength,
} from 'class-validator';

export enum WorkflowStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
}

export enum CurrentVersionStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  HISTORY = 'history',
}

export class Workflow {
  @ApiProperty({ description: '工作流ID', example: 'uuid-string' })
  id: string;

  @ApiProperty({
    description: '工作流实例ID，用于执行接口',
    example: 'wf_xxxxxxxxxxxxxxxx',
  })
  instanceId: string;

  @ApiProperty({ description: '工作流名称', maxLength: 255 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiProperty({ description: '工作流描述', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: '工作流状态',
    enum: WorkflowStatus,
    default: WorkflowStatus.DRAFT,
  })
  @IsEnum(WorkflowStatus)
  status: WorkflowStatus;

  @ApiProperty({ description: '当前版本号', default: 1 })
  @IsInt()
  currentVersion: number;

  @ApiProperty({
    description: '当前版本状态',
    enum: CurrentVersionStatus,
    default: CurrentVersionStatus.DRAFT,
  })
  @IsEnum(CurrentVersionStatus)
  currentVersionStatus: CurrentVersionStatus;

  @ApiProperty({ description: '最新发布版本号', required: false })
  @IsInt()
  @IsOptional()
  latestPublishedVersion?: number;

  @ApiProperty({ description: '最新发布时间', required: false })
  @IsOptional()
  latestPublishedAt?: Date;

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

  @ApiProperty({ description: '创建时间' })
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  updatedAt: Date;

  @ApiProperty({ description: '删除时间', required: false })
  deletedAt?: Date;
}
