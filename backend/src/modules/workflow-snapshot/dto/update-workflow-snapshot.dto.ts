import { ApiProperty } from '@nestjs/swagger';
import { IsObject, IsOptional } from 'class-validator';

export class UpdateWorkflowSnapshotDto {
  @ApiProperty({ description: '工作流定义JSON', required: false })
  @IsObject()
  @IsOptional()
  definition?: Record<string, any>;
}
