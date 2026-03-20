import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsObject, IsOptional } from 'class-validator';
import { WorkflowVersion } from '@/modules/workflow-version/entities/workflow-version.entity';
import { Workflow } from '@/modules/workflow/entities/workflow.entity';

export class WorkflowSnapshot {
  @ApiProperty({ description: '快照ID', example: 'uuid-string' })
  id: string;

  @ApiProperty({
    description: '版本ID（草稿快照时为空）',
    maxLength: 36,
    nullable: true,
  })
  @IsString()
  @IsOptional()
  versionId?: string | null;

  @ApiProperty({ description: '工作流ID', maxLength: 36 })
  @IsString()
  @IsNotEmpty()
  workflowId: string;

  @ApiProperty({ description: '工作流定义JSON' })
  @IsObject()
  @IsNotEmpty()
  definition: Record<string, any> | null;

  @ApiProperty({ description: '创建时间' })
  createdAt: Date;

  @ApiProperty({ description: '所属版本' })
  version?: WorkflowVersion;

  @ApiProperty({ description: '所属工作流' })
  workflow?: Workflow;
}
