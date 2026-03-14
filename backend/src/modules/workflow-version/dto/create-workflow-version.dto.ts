import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  MaxLength,
  Min,
  IsEnum,
} from 'class-validator';
import { WorkflowVersionStatus } from '@/modules/workflow-version/entities/workflow-version.entity';

export class CreateWorkflowVersionDto {
  @ApiProperty({ description: '工作流ID', maxLength: 36 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(36)
  workflowId: string;

  @ApiProperty({ description: '版本号' })
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  versionNumber: number;

  @ApiProperty({ description: '版本描述', required: false })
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

  @ApiProperty({
    description: '版本状态',
    enum: WorkflowVersionStatus,
    default: WorkflowVersionStatus.DRAFT,
    required: false,
  })
  @IsEnum(WorkflowVersionStatus)
  @IsOptional()
  status?: WorkflowVersionStatus;
}
