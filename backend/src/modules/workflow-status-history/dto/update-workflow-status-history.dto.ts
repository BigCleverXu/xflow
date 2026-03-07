import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class UpdateWorkflowStatusHistoryDto {
  @ApiProperty({ description: '变更原因', required: false })
  @IsString()
  @IsOptional()
  reason?: string;
}
