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
  IsNumber,
  MaxLength,
} from 'class-validator';
import { WorkflowVersion } from '../../workflow-version/entities/workflow-version.entity';

@Entity('workflow_node')
@Index(['versionId'])
@Index(['nodeType'])
export class WorkflowNode {
  @ApiProperty({ description: '节点ID', example: 'uuid-string' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '版本ID', maxLength: 36 })
  @Column({ type: 'varchar', length: 36, nullable: false, name: 'version_id' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(36)
  versionId: string;

  @ApiProperty({ description: '节点类型', maxLength: 50 })
  @Column({ type: 'varchar', length: 50, nullable: false, name: 'node_type' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  nodeType: string;

  @ApiProperty({ description: '节点名称', maxLength: 255 })
  @Column({ type: 'varchar', length: 255, nullable: false, name: 'node_name' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  nodeName: string;

  @ApiProperty({ description: '节点配置JSON', required: false })
  @Column({ type: 'json', nullable: true, name: 'node_config' })
  @IsOptional()
  nodeConfig: Record<string, any>;

  @ApiProperty({ description: '节点顺序' })
  @Column({ type: 'int', nullable: false, name: 'node_order' })
  @IsInt()
  @IsNotEmpty()
  nodeOrder: number;

  @ApiProperty({ description: 'X坐标位置' })
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: false,
    name: 'position_x',
  })
  @IsNumber()
  @IsNotEmpty()
  positionX: number;

  @ApiProperty({ description: 'Y坐标位置' })
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: false,
    name: 'position_y',
  })
  @IsNumber()
  @IsNotEmpty()
  positionY: number;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: '所属版本' })
  @ManyToOne(() => WorkflowVersion, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'version_id' })
  version: WorkflowVersion;
}
