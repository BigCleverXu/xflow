import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { WorkflowStatusHistoryService } from './workflow-status-history.service';
import { CreateWorkflowStatusHistoryDto } from './dto/create-workflow-status-history.dto';
import { WorkflowStatusHistory } from './entities/workflow-status-history.entity';

@ApiTags('workflow-status-history')
@Controller('workflow-status-history')
export class WorkflowStatusHistoryController {
  constructor(
    private readonly statusHistoryService: WorkflowStatusHistoryService,
  ) {}

  @Post()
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
    );
  }

  @Get('workflow/:workflowId')
  @ApiOperation({ summary: '查询工作流状态历史' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
    type: [WorkflowStatusHistory],
  })
  findByWorkflow(
    @Param('workflowId') workflowId: string,
  ): Promise<WorkflowStatusHistory[]> {
    return this.statusHistoryService.findByWorkflow(workflowId);
  }

  @Get(':id')
  @ApiOperation({ summary: '查询单条记录' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
    type: WorkflowStatusHistory,
  })
  @ApiResponse({ status: 404, description: '记录不存在' })
  findOne(@Param('id') id: string): Promise<WorkflowStatusHistory> {
    return this.statusHistoryService.findOne(id);
  }

  @Get('workflow/:workflowId/latest')
  @ApiOperation({ summary: '查询最新状态变更' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
    type: WorkflowStatusHistory,
  })
  @ApiResponse({ status: 404, description: '记录不存在' })
  findLatest(
    @Param('workflowId') workflowId: string,
  ): Promise<WorkflowStatusHistory | null> {
    return this.statusHistoryService.findLatest(workflowId);
  }
}
