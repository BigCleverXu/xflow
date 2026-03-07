import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsInt, MaxLength } from 'class-validator';

export class CreateWorkflowExecutionDto {
  @ApiProperty({ description: '工作流ID', maxLength: 36 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(36)
  workflowId: string;

  @ApiProperty({ description: '版本号' })
  @IsInt()
  @IsNotEmpty()
  versionNumber: number;

  @ApiProperty({ description: '执行者ID', maxLength: 36 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(36)
  executorId: string;

  @ApiProperty({ description: '执行者名称', maxLength: 100 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  executorName: string;
}
