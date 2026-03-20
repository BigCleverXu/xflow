import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { OperateLog } from '@/common/annotations';
import {
  WorkflowExecutionService,
  QueryWorkflowExecutionDto,
} from '@/modules/workflow-execution/workflow-execution.service';
import { CreateWorkflowExecutionDto } from '@/modules/workflow-execution/dto/create-workflow-execution.dto';
import { ExecutionStatus } from '@/modules/workflow-execution/entities/workflow-execution.entity';
import {
  QueryExecutionLogsDto,
  NodeExecutionStatus,
} from '@/modules/workflow-execution/dto/query-execution-logs.dto';

@ApiTags('workflow-execution')
@Controller('workflow-execution')
export class WorkflowExecutionController {
  constructor(private readonly executionService: WorkflowExecutionService) {}

  @Post()
  @OperateLog({ description: '创建执行实例', module: '工作流执行' })
  @ApiOperation({ summary: '创建执行实例' })
  @ApiResponse({ status: 201, description: '执行实例创建成功' })
  @ApiResponse({ status: 404, description: '工作流不存在' })
  async create(@Body() createDto: CreateWorkflowExecutionDto) {
    return await this.executionService.create(createDto.workflowId, createDto);
  }

  @Get()
  @OperateLog({ description: '查询执行实例列表', module: '工作流执行' })
  @ApiOperation({ summary: '查询执行实例列表' })
  @ApiResponse({ status: 200, description: '返回执行实例列表' })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: '页码',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: '每页数量',
  })
  @ApiQuery({
    name: 'workflowId',
    required: false,
    type: String,
    description: '工作流ID',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: ExecutionStatus,
    description: '执行状态',
  })
  @ApiQuery({
    name: 'startTime',
    required: false,
    type: String,
    description:
      '开始时间(17位时间戳，格式: YYYYMMDDHHmmssSSS)，筛选startTime >= 该值的记录',
  })
  @ApiQuery({
    name: 'endTime',
    required: false,
    type: String,
    description:
      '结束时间(17位时间戳，格式: YYYYMMDDHHmmssSSS)，筛选endTime <= 该值的记录',
  })
  async findAll(@Query() query: QueryWorkflowExecutionDto) {
    return await this.executionService.findAll(query);
  }

  @Get(':id')
  @OperateLog({ description: '查询执行实例详情', module: '工作流执行' })
  @ApiOperation({ summary: '查询单个执行实例' })
  @ApiResponse({ status: 200, description: '返回执行实例详情' })
  @ApiResponse({ status: 404, description: '执行实例不存在' })
  async findOne(@Param('id') id: string) {
    return await this.executionService.findOne(id);
  }

  @Get(':id/progress')
  @OperateLog({ description: '查询执行进度', module: '工作流执行' })
  @ApiOperation({ summary: '查询执行进度' })
  @ApiResponse({ status: 200, description: '返回执行进度信息' })
  @ApiResponse({ status: 404, description: '执行实例不存在' })
  async getProgress(@Param('id') id: string) {
    return await this.executionService.getProgress(id);
  }

  @Get(':id/logs')
  @OperateLog({ description: '查询执行日志', module: '工作流执行' })
  @ApiOperation({ summary: '查询执行日志' })
  @ApiResponse({ status: 200, description: '返回执行日志列表' })
  @ApiResponse({ status: 404, description: '执行实例不存在' })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: '页码',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: '每页数量',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: NodeExecutionStatus,
    description: '节点执行状态',
  })
  @ApiQuery({
    name: 'nodeType',
    required: false,
    type: String,
    description: '节点类型',
  })
  async getLogs(
    @Param('id') id: string,
    @Query() query: QueryExecutionLogsDto,
  ) {
    return await this.executionService.getLogs(id, query);
  }

  @Get('workflow/:workflowId')
  @OperateLog({ description: '查询工作流执行历史', module: '工作流执行' })
  @ApiOperation({ summary: '查询工作流执行历史' })
  @ApiResponse({ status: 200, description: '返回工作流执行历史' })
  @ApiResponse({ status: 404, description: '工作流不存在' })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: '页码',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: '每页数量',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: ExecutionStatus,
    description: '执行状态',
  })
  @ApiQuery({
    name: 'startTime',
    required: false,
    type: String,
    description:
      '开始时间(17位时间戳，格式: YYYYMMDDHHmmssSSS)，筛选startTime >= 该值的记录',
  })
  @ApiQuery({
    name: 'endTime',
    required: false,
    type: String,
    description:
      '结束时间(17位时间戳，格式: YYYYMMDDHHmmssSSS)，筛选endTime <= 该值的记录',
  })
  async findByWorkflow(
    @Param('workflowId') workflowId: string,
    @Query() query: QueryWorkflowExecutionDto,
  ) {
    return await this.executionService.findByWorkflow(workflowId, query);
  }

  @Patch(':id/status')
  @OperateLog({ description: '更新执行状态', module: '工作流执行' })
  @ApiOperation({ summary: '更新执行状态' })
  @ApiResponse({ status: 200, description: '执行状态更新成功' })
  @ApiResponse({ status: 404, description: '执行实例不存在' })
  async updateStatus(
    @Param('id') id: string,
    @Body()
    body: {
      status: ExecutionStatus;
      resultSummary?: string;
      errorMessage?: string;
    },
  ) {
    return await this.executionService.updateStatus(
      id,
      body.status,
      body.resultSummary,
      body.errorMessage,
    );
  }

  @Post(':id/start')
  @OperateLog({ description: '开始执行工作流', module: '工作流执行' })
  @ApiOperation({ summary: '开始执行' })
  @ApiResponse({ status: 200, description: '执行开始成功' })
  @ApiResponse({ status: 404, description: '执行实例不存在' })
  @ApiResponse({ status: 400, description: '执行状态不允许开始' })
  async start(@Param('id') id: string) {
    return await this.executionService.start(id);
  }

  @Post(':id/complete')
  @OperateLog({ description: '完成工作流执行', module: '工作流执行' })
  @ApiOperation({ summary: '完成执行' })
  @ApiResponse({ status: 200, description: '执行完成成功' })
  @ApiResponse({ status: 404, description: '执行实例不存在' })
  @ApiResponse({ status: 400, description: '执行状态不允许完成' })
  async complete(
    @Param('id') id: string,
    @Body() body: { resultSummary: string },
  ) {
    return await this.executionService.complete(id, body.resultSummary);
  }

  @Post(':id/fail')
  @OperateLog({ description: '标记工作流执行失败', module: '工作流执行' })
  @ApiOperation({ summary: '执行失败' })
  @ApiResponse({ status: 200, description: '执行失败记录成功' })
  @ApiResponse({ status: 404, description: '执行实例不存在' })
  @ApiResponse({ status: 400, description: '执行状态不允许标记失败' })
  async fail(@Param('id') id: string, @Body() body: { errorMessage: string }) {
    return await this.executionService.fail(id, body.errorMessage);
  }

  @Post(':id/cancel')
  @OperateLog({ description: '取消工作流执行', module: '工作流执行' })
  @ApiOperation({ summary: '取消执行' })
  @ApiResponse({ status: 200, description: '执行取消成功' })
  @ApiResponse({ status: 404, description: '执行实例不存在' })
  @ApiResponse({ status: 400, description: '执行状态不允许取消' })
  async cancel(@Param('id') id: string) {
    return await this.executionService.cancel(id);
  }
}
