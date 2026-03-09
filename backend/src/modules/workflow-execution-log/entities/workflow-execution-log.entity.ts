import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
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
  IsNumber,
  IsArray,
  Min,
} from 'class-validator';
import { WorkflowExecution } from '../../workflow-execution/entities/workflow-execution.entity';

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
  FATAL = 'FATAL',
}

export enum LogCategory {
  SYSTEM = 'SYSTEM',
  EXECUTION = 'EXECUTION',
  PERFORMANCE = 'PERFORMANCE',
  AUDIT = 'AUDIT',
}

@Entity('workflow_execution_log')
@Index(['executionId'])
@Index(['logLevel'])
@Index(['logTime'])
@Index(['traceId'])
@Index(['category'])
@Index(['executionId', 'traceId'])
@Index(['instanceId'])
@Index(['executionId', 'sequence'])
export class WorkflowExecutionLog {
  @ApiProperty({ description: '日志ID', example: 'uuid-string' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '工作流实例ID', maxLength: 32, required: false })
  @Column({ type: 'varchar', length: 32, nullable: true, name: 'instance_id' })
  @IsString()
  @IsOptional()
  @MaxLength(32)
  instanceId?: string;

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

  @ApiProperty({ description: '日志时间' })
  @Column({
    type: 'datetime',
    nullable: false,
    default: () => 'CURRENT_TIMESTAMP',
    name: 'log_time',
  })
  logTime: Date;

  @ApiProperty({ description: '日志级别', enum: LogLevel })
  @Column({ type: 'enum', enum: LogLevel, nullable: false, name: 'log_level' })
  @IsEnum(LogLevel)
  @IsNotEmpty()
  logLevel: LogLevel;

  @ApiProperty({ description: '日志消息' })
  @Column({ type: 'text', nullable: false })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiProperty({ description: '节点ID', maxLength: 36, required: false })
  @Column({ type: 'varchar', length: 36, nullable: true, name: 'node_id' })
  @IsString()
  @IsOptional()
  @MaxLength(36)
  nodeId: string;

  @ApiProperty({ description: '节点类型', maxLength: 50, required: false })
  @Column({ type: 'varchar', length: 50, nullable: true, name: 'node_type' })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  nodeType: string;

  @ApiProperty({ description: '操作者ID', maxLength: 36, required: false })
  @Column({ type: 'varchar', length: 36, nullable: true, name: 'operator_id' })
  @IsString()
  @IsOptional()
  @MaxLength(36)
  operatorId: string;

  @ApiProperty({ description: '元数据JSON', required: false })
  @Column({ type: 'json', nullable: true })
  @IsOptional()
  metadata: Record<string, any>;

  @ApiProperty({ description: '执行耗时(毫秒)', required: false })
  @Column({ type: 'int', nullable: true, name: 'execution_time' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  executionTime: number;

  @ApiProperty({ description: '日志分类', enum: LogCategory, required: false })
  @Column({
    type: 'enum',
    enum: LogCategory,
    nullable: true,
    default: LogCategory.EXECUTION,
  })
  @IsOptional()
  @IsEnum(LogCategory)
  category: LogCategory;

  @ApiProperty({ description: '日志来源', maxLength: 100, required: false })
  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  source: string;

  @ApiProperty({ description: '追踪ID', maxLength: 64, required: false })
  @Column({ type: 'varchar', length: 64, nullable: true, name: 'trace_id' })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  traceId: string;

  @ApiProperty({ description: '日志序列号', required: false })
  @Column({ type: 'int', nullable: true, name: 'sequence' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  sequence: number;

  @ApiProperty({ description: '标签数组', required: false })
  @Column({ type: 'json', nullable: true })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags: string[];

  @ApiProperty({ description: '所属执行记录' })
  @ManyToOne(() => WorkflowExecution, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'execution_id' })
  execution: WorkflowExecution;
}
