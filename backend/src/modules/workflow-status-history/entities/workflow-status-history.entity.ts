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
import { IsString, IsNotEmpty, IsOptional, MaxLength } from 'class-validator';
import { Workflow } from '../../workflow/entities/workflow.entity';

@Entity('workflow_status_history')
@Index(['workflowId'])
@Index(['changedAt'])
export class WorkflowStatusHistory {
  @ApiProperty({ description: '状态历史ID', example: 'uuid-string' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '工作流ID', maxLength: 36 })
  @Column({ type: 'varchar', length: 36, nullable: false, name: 'workflow_id' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(36)
  workflowId: string;

  @ApiProperty({ description: '原状态', maxLength: 50, required: false })
  @Column({ type: 'varchar', length: 50, nullable: true, name: 'from_status' })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  fromStatus: string;

  @ApiProperty({ description: '目标状态', maxLength: 50 })
  @Column({ type: 'varchar', length: 50, nullable: false, name: 'to_status' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  toStatus: string;

  @ApiProperty({ description: '变更时间' })
  @CreateDateColumn({ name: 'changed_at' })
  changedAt: Date;

  @ApiProperty({ description: '变更者ID', maxLength: 36 })
  @Column({
    type: 'varchar',
    length: 36,
    nullable: false,
    name: 'changed_by_id',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(36)
  changedById: string;

  @ApiProperty({ description: '变更者名称', maxLength: 100 })
  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'changed_by_name',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  changedByName: string;

  @ApiProperty({ description: '变更原因', required: false })
  @Column({ type: 'text', nullable: true })
  @IsString()
  @IsOptional()
  reason: string;

  @ApiProperty({ description: '所属工作流' })
  @ManyToOne(() => Workflow, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'workflow_id' })
  workflow: Workflow;
}
