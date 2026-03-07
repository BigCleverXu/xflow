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
import { IsString, IsNotEmpty, IsObject } from 'class-validator';
import { WorkflowVersion } from '../../workflow-version/entities/workflow-version.entity';
import { Workflow } from '../../workflow/entities/workflow.entity';

@Entity('workflow_snapshot')
@Index(['workflowId'])
export class WorkflowSnapshot {
  @ApiProperty({ description: '快照ID', example: 'uuid-string' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: '版本ID（草稿快照时为空）',
    maxLength: 36,
    nullable: true,
  })
  @Column({
    type: 'varchar',
    length: 36,
    nullable: true,
    unique: true,
    name: 'version_id',
  })
  @IsString()
  versionId?: string;

  @ApiProperty({ description: '工作流ID', maxLength: 36 })
  @Column({ type: 'varchar', length: 36, nullable: false, name: 'workflow_id' })
  @IsString()
  @IsNotEmpty()
  workflowId: string;

  @ApiProperty({ description: '工作流定义JSON' })
  @Column({ type: 'json', nullable: false })
  @IsObject()
  @IsNotEmpty()
  definition: Record<string, any>;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: '所属版本' })
  @ManyToOne(() => WorkflowVersion, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'version_id' })
  version?: WorkflowVersion;

  @ApiProperty({ description: '所属工作流' })
  @ManyToOne(() => Workflow, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'workflow_id' })
  workflow: Workflow;
}
