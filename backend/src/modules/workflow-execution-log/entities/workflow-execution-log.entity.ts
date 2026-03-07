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
} from 'class-validator';
import { WorkflowExecution } from '../../workflow-execution/entities/workflow-execution.entity';

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
  FATAL = 'FATAL',
}

@Entity('workflow_execution_log')
@Index(['executionId'])
@Index(['logLevel'])
@Index(['logTime'])
export class WorkflowExecutionLog {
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

  @ApiProperty({ description: '所属执行记录' })
  @ManyToOne(() => WorkflowExecution, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'execution_id' })
  execution: WorkflowExecution;
}
