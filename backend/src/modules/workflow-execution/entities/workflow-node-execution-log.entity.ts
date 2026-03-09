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
  IsEnum,
  MaxLength,
  IsInt,
} from 'class-validator';
import { WorkflowExecution } from './workflow-execution.entity';

export enum NodeExecutionStatus {
  STARTED = 'started',
  COMPLETED = 'completed',
  ERROR = 'error',
}

@Entity('workflow_node_execution_log')
@Index(['executionId'])
@Index(['nodeId'])
@Index(['status'])
@Index(['startTime'])
export class WorkflowNodeExecutionLog {
  @ApiProperty({ description: '日志ID', example: 'uuid-string' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '执行ID', maxLength: 36 })
  @Column({
    type: 'varchar',
    length: 36,
    nullable: false,
    name: 'execution_id',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(36)
  executionId: string;

  @ApiProperty({ description: '节点ID', maxLength: 100 })
  @Column({ type: 'varchar', length: 100, nullable: false, name: 'node_id' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nodeId: string;

  @ApiProperty({ description: '节点类型', maxLength: 50 })
  @Column({ type: 'varchar', length: 50, nullable: false, name: 'node_type' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  nodeType: string;

  @ApiProperty({ description: '节点名称', required: false })
  @Column({ type: 'varchar', length: 255, nullable: true, name: 'node_text' })
  @IsString()
  @IsOptional()
  @MaxLength(255)
  nodeText: string;

  @ApiProperty({
    description: '执行状态',
    enum: NodeExecutionStatus,
  })
  @Column({
    type: 'enum',
    enum: NodeExecutionStatus,
    nullable: false,
  })
  @IsEnum(NodeExecutionStatus)
  status: NodeExecutionStatus;

  @ApiProperty({ description: '开始时间' })
  @Column({ type: 'varchar', length: 17, nullable: false, name: 'start_time' })
  @IsString()
  startTime: string;

  @ApiProperty({ description: '结束时间', required: false })
  @Column({ type: 'varchar', length: 17, nullable: true, name: 'end_time' })
  @IsOptional()
  @IsString()
  endTime: string;

  @ApiProperty({ description: '输入数据', required: false })
  @Column({ type: 'json', nullable: true, name: 'input_data' })
  @IsOptional()
  inputData: Record<string, any>;

  @ApiProperty({ description: '输出数据', required: false })
  @Column({ type: 'json', nullable: true, name: 'output_data' })
  @IsOptional()
  outputData: Record<string, any>;

  @ApiProperty({ description: '错误信息', required: false })
  @Column({ type: 'text', nullable: true, name: 'error_message' })
  @IsString()
  @IsOptional()
  errorMessage: string;

  @ApiProperty({ description: '执行时长(毫秒)', required: false })
  @Column({ type: 'int', nullable: true })
  @IsOptional()
  @IsInt()
  duration: number;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: '所属执行记录' })
  @ManyToOne(() => WorkflowExecution, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'execution_id' })
  execution: WorkflowExecution;
}
