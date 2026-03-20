import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { OperateLog } from '@/common/annotations';
import { WorkflowStatusHistoryService } from '@/modules/workflow-status-history/workflow-status-history.service';
import { CreateWorkflowStatusHistoryDto } from '@/modules/workflow-status-history/dto/create-workflow-status-history.dto';
import { WorkflowStatusHistory } from '@/modules/workflow-status-history/entities/workflow-status-history.entity';

@ApiTags('workflow-status-history')
@Controller('workflow-status-history')
export class WorkflowStatusHistoryController {
  constructor(
    private readonly statusHistoryService: WorkflowStatusHistoryService,
  ) {}

  @Post()
  @OperateLog({ description: '创建状态变更记录', module: '状态历史' })
  @ApiOperation({ summary: '创建状态变更记录' })
  @ApiResponse({
    status: 201,
    description: '创建成功',
    type: WorkflowStatusHistory,
  })
  @ApiResponse({ status: 400, description: '请求参数错误' })
  create(
    @Body() createDto: CreateWorkflowStatusHistoryDto,
  ): Promise<WorkflowStatusHistory> {
    return this.statusHistoryService.create(
      createDto.workflowId || '',
      createDto,
    ) as Promise<WorkflowStatusHistory>;
  }
}
