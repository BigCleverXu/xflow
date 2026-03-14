import { ApiProperty } from '@nestjs/swagger';
import { NodeExecutionStatus } from '@/modules/workflow-execution/dto/query-execution-logs.dto';

export class NodeExecutionLogDto {
  @ApiProperty({ description: '日志ID' })
  id: string;

  @ApiProperty({ description: '执行ID' })
  executionId: string;

  @ApiProperty({ description: '节点ID' })
  nodeId: string;

  @ApiProperty({ description: '节点类型' })
  nodeType: string;

  @ApiProperty({ description: '节点名称', required: false })
  nodeText?: string;

  @ApiProperty({
    description: '节点执行状态',
    enum: NodeExecutionStatus,
  })
  status: NodeExecutionStatus;

  @ApiProperty({ description: '开始时间' })
  startTime: string;

  @ApiProperty({ description: '结束时间', required: false })
  endTime?: string;

  @ApiProperty({ description: '输入数据', required: false })
  inputData?: Record<string, any>;

  @ApiProperty({ description: '输出数据', required: false })
  outputData?: Record<string, any>;

  @ApiProperty({ description: '错误信息', required: false })
  errorMessage?: string;

  @ApiProperty({ description: '执行时长(毫秒)', required: false })
  duration?: number;
}

export class ExecutionLogsResponseDto {
  @ApiProperty({ description: '日志列表', type: [NodeExecutionLogDto] })
  items: NodeExecutionLogDto[];

  @ApiProperty({ description: '总数' })
  total: number;

  @ApiProperty({ description: '当前页码' })
  page: number;

  @ApiProperty({ description: '每页数量' })
  limit: number;
}
