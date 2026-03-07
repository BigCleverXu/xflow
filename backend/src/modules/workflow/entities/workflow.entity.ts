import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsInt,
  MaxLength,
} from 'class-validator';

export enum WorkflowStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
}

export enum CurrentVersionStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  HISTORY = 'history',
}

@Entity('workflow')
export class Workflow {
  @ApiProperty({ description: '工作流ID', example: 'uuid-string' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: '工作流实例ID，用于执行接口',
    example: 'wf_xxxxxxxxxxxxxxxx',
  })
  @Column({ type: 'varchar', length: 32, unique: true, name: 'instance_id' })
  instanceId: string;

  @ApiProperty({ description: '工作流名称', maxLength: 255 })
  @Column({ type: 'varchar', length: 255, nullable: false })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiProperty({ description: '工作流描述', required: false })
  @Column({ type: 'text', nullable: true })
  @IsString()
  @IsOptional()
  description: string;

  @ApiProperty({
    description: '工作流状态',
    enum: WorkflowStatus,
    default: WorkflowStatus.DRAFT,
  })
  @Column({
    type: 'enum',
    enum: WorkflowStatus,
    default: WorkflowStatus.DRAFT,
  })
  @IsEnum(WorkflowStatus)
  status: WorkflowStatus;

  @ApiProperty({ description: '当前版本号', default: 1 })
  @Column({ type: 'int', default: 1, name: 'current_version' })
  @IsInt()
  currentVersion: number;

  @ApiProperty({
    description: '当前版本状态',
    enum: CurrentVersionStatus,
    default: CurrentVersionStatus.DRAFT,
  })
  @Column({
    type: 'enum',
    enum: CurrentVersionStatus,
    default: CurrentVersionStatus.DRAFT,
    name: 'current_version_status',
  })
  @IsEnum(CurrentVersionStatus)
  currentVersionStatus: CurrentVersionStatus;

  @ApiProperty({ description: '最新发布版本号', required: false })
  @Column({ type: 'int', nullable: true, name: 'latest_published_version' })
  @IsInt()
  @IsOptional()
  latestPublishedVersion: number;

  @ApiProperty({ description: '最新发布时间', required: false })
  @Column({ type: 'datetime', nullable: true, name: 'latest_published_at' })
  @IsOptional()
  latestPublishedAt: Date;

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

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ApiProperty({ description: '删除时间', required: false })
  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date;
}
