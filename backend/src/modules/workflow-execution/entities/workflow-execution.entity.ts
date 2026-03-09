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
  IsEnum,
  MaxLength,
  IsObject,
  IsBoolean,
} from 'class-validator';
import { Workflow } from '../../workflow/entities/workflow.entity';

export enum ExecutionStatus {
  PENDING = 'pending',
  RUNNING = 'running',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

@Entity('workflow_execution')
@Index(['workflowId'])
@Index(['status'])
@Index(['startTime'])
export class WorkflowExecution {
  @ApiProperty({ description: '执行ID', example: 'uuid-string' })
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

  @ApiProperty({
    description: '执行状态',
    enum: ExecutionStatus,
    default: ExecutionStatus.PENDING,
  })
  @Column({
    type: 'enum',
    enum: ExecutionStatus,
    default: ExecutionStatus.PENDING,
  })
  @IsEnum(ExecutionStatus)
  status: ExecutionStatus;

  @ApiProperty({ description: '开始时间', required: false })
  @Column({ type: 'varchar', length: 17, nullable: true, name: 'start_time' })
  @IsOptional()
  @IsString()
  startTime: string;

  @ApiProperty({ description: '结束时间', required: false })
  @Column({ type: 'varchar', length: 17, nullable: true, name: 'end_time' })
  @IsOptional()
  @IsString()
  endTime: string;

  @ApiProperty({ description: '执行者ID', maxLength: 36 })
  @Column({ type: 'varchar', length: 36, nullable: false, name: 'executor_id' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(36)
  executorId: string;

  @ApiProperty({ description: '执行者名称', maxLength: 100 })
  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
    name: 'executor_name',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  executorName: string;

  @ApiProperty({ description: '结果摘要', required: false })
  @Column({ type: 'text', nullable: true, name: 'result_summary' })
  @IsString()
  @IsOptional()
  resultSummary: string;

  @ApiProperty({ description: '错误信息', required: false })
  @Column({ type: 'text', nullable: true, name: 'error_message' })
  @IsString()
  @IsOptional()
  errorMessage: string;

  @ApiProperty({ description: '当前执行节点ID', required: false })
  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
    name: 'current_node_id',
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  currentNodeId: string;

  @ApiProperty({ description: '当前执行节点名称', required: false })
  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    name: 'current_node_text',
  })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  currentNodeText: string;

  @ApiProperty({ description: '已完成节点数', default: 0 })
  @Column({ type: 'int', default: 0, name: 'completed_nodes' })
  @IsInt()
  @IsOptional()
  completedNodes: number;

  @ApiProperty({ description: '总节点数', default: 0 })
  @Column({ type: 'int', default: 0, name: 'total_nodes' })
  @IsInt()
  @IsOptional()
  totalNodes: number;

  @ApiProperty({ description: '输入变量', required: false })
  @Column({ type: 'json', nullable: true, name: 'input_variables' })
  @IsObject()
  @IsOptional()
  inputVariables: Record<string, any>;

  @ApiProperty({ description: '是否跳过发布检查', default: false })
  @Column({ type: 'boolean', default: false, name: 'skip_publish_check' })
  @IsBoolean()
  @IsOptional()
  skipPublishCheck: boolean;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: '所属工作流' })
  @ManyToOne(() => Workflow, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'workflow_id' })
  workflow: Workflow;
}
