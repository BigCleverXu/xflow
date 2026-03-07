import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  MaxLength,
  IsEnum,
} from 'class-validator';
import { Workflow } from '../../workflow/entities/workflow.entity';

export enum WorkflowVersionStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  HISTORY = 'history',
}

@Entity('workflow_version')
@Index(['workflowId'])
@Index(['versionNumber'])
export class WorkflowVersion {
  @ApiProperty({ description: '版本ID', example: 'uuid-string' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '工作流ID', maxLength: 36 })
  @Column({ type: 'varchar', length: 36, nullable: false, name: 'workflow_id' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(36)
  workflowId: string;

  @ApiProperty({ description: '版本号' })
  @Column({ type: 'int', nullable: false, name: 'version_number' })
  @IsInt()
  @IsNotEmpty()
  versionNumber: number;

  @ApiProperty({ description: '版本描述', required: false })
  @Column({ type: 'text', nullable: true })
  @IsString()
  @IsOptional()
  description: string;

  @ApiProperty({ description: '创建者ID', maxLength: 36 })
  @Column({ type: 'varchar', length: 36, nullable: false, name: 'creator_id' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(36)
  creatorId: string;

  @ApiProperty({ description: '创建者名称', maxLength: 100 })
  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'creator_name',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  creatorName: string;

  @ApiProperty({
    description: '版本状态',
    enum: WorkflowVersionStatus,
    default: WorkflowVersionStatus.DRAFT,
  })
  @Column({
    type: 'enum',
    enum: WorkflowVersionStatus,
    default: WorkflowVersionStatus.DRAFT,
    nullable: false,
  })
  @IsEnum(WorkflowVersionStatus)
  status: WorkflowVersionStatus;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: '所属工作流' })
  @ManyToOne(() => Workflow, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'workflow_id' })
  workflow: Workflow;
}
