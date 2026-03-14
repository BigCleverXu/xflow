import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, MaxLength } from 'class-validator';
import { Workflow } from '@/modules/workflow/entities/workflow.entity';

export class WorkflowStatusHistory {
  @ApiProperty({ description: '状态历史ID', example: 'uuid-string' })
  id: string;

  @ApiProperty({ description: '工作流ID', maxLength: 36 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(36)
  workflowId: string;

  @ApiProperty({ description: '原状态', maxLength: 50, required: false })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  fromStatus?: string;

  @ApiProperty({ description: '目标状态', maxLength: 50 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  toStatus: string;

  @ApiProperty({ description: '变更时间' })
  changedAt: Date;

  @ApiProperty({ description: '变更者ID', maxLength: 36 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(36)
  changedById: string;

  @ApiProperty({ description: '变更者名称', maxLength: 100 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  changedByName: string;

  @ApiProperty({ description: '变更原因', required: false })
  @IsString()
  @IsOptional()
  reason?: string;

  @ApiProperty({ description: '所属工作流' })
  workflow?: Workflow;
}
