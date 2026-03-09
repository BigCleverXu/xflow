import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { WorkflowExecutionLogService } from './workflow-execution-log.service';
import { CreateWorkflowExecutionLogDto } from './dto/create-workflow-execution-log.dto';
import { BatchCreateLogDto } from './dto/batch-create-log.dto';
import {
  WorkflowExecutionLog,
  LogLevel,
  LogCategory,
} from './entities/workflow-execution-log.entity';
import { PaginationDto } from '../../common/dto/pagination.dto';

@ApiTags('workflow-execution-log')
@Controller('workflow-execution-log')
export class WorkflowExecutionLogController {
  constructor(private readonly logService: WorkflowExecutionLogService) {}

  @Post()
  @ApiOperation({ summary: '创建日志', description: '创建单条工作流执行日志' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: '创建成功',
    type: WorkflowExecutionLog,
  })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: '请求参数错误' })
  async create(
    @Body() createDto: CreateWorkflowExecutionLogDto,
  ): Promise<WorkflowExecutionLog> {
    if (!createDto.executionId) {
      throw new BadRequestException('executionId is required');
    }
    return this.logService.create(createDto.executionId, createDto);
  }

  @Post('batch')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: '批量创建日志',
    description: '批量创建工作流执行日志，适用于高并发场景',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: '批量创建成功',
    type: [WorkflowExecutionLog],
  })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: '请求参数错误' })
  async createBatch(
    @Body() batchDto: BatchCreateLogDto,
  ): Promise<WorkflowExecutionLog[]> {
    return this.logService.createBatch(
      batchDto.executionId,
      batchDto.logs,
      batchDto.instanceId,
    );
  }

  @Get('execution/:executionId')
  @ApiOperation({
    summary: '查询执行日志列表',
    description: '分页查询指定执行实例的日志，支持按日志级别筛选',
  })
  @ApiParam({ name: 'executionId', description: '执行ID', type: String })
  @ApiQuery({
    name: 'page',
    required: false,
    description: '页码',
    type: Number,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: '每页数量',
    type: Number,
  })
  @ApiQuery({
    name: 'logLevel',
    required: false,
    description: '日志级别',
    enum: LogLevel,
  })
  @ApiResponse({ status: HttpStatus.OK, description: '查询成功' })
  async findByExecution(
    @Param('executionId') executionId: string,
    @Query() query: PaginationDto & { logLevel?: LogLevel },
  ): Promise<{
    data: WorkflowExecutionLog[];
    total: number;
    page: number;
    limit: number;
  }> {
    return this.logService.findByExecution(executionId, query);
  }

  @Get('instance/:instanceId')
  @ApiOperation({
    summary: '按工作流实例ID查询日志',
    description:
      '分页查询指定工作流实例的日志，支持按日志级别、分类和时间范围筛选',
  })
  @ApiParam({ name: 'instanceId', description: '工作流实例ID', type: String })
  @ApiQuery({
    name: 'page',
    required: false,
    description: '页码',
    type: Number,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: '每页数量',
    type: Number,
  })
  @ApiQuery({
    name: 'logLevel',
    required: false,
    description: '日志级别',
    enum: LogLevel,
  })
  @ApiQuery({
    name: 'category',
    required: false,
    description: '日志分类',
    enum: LogCategory,
  })
  @ApiQuery({
    name: 'startTime',
    required: false,
    description: '开始时间（ISO 8601格式）',
    type: String,
  })
  @ApiQuery({
    name: 'endTime',
    required: false,
    description: '结束时间（ISO 8601格式）',
    type: String,
  })
  @ApiResponse({ status: HttpStatus.OK, description: '查询成功' })
  async findByInstanceId(
    @Param('instanceId') instanceId: string,
    @Query()
    query: PaginationDto & {
      logLevel?: LogLevel;
      category?: LogCategory;
      startTime?: string;
      endTime?: string;
    },
  ): Promise<{
    data: WorkflowExecutionLog[];
    total: number;
    page: number;
    limit: number;
  }> {
    return this.logService.findByInstanceId(instanceId, query);
  }

  @Get(':id')
  @ApiOperation({
    summary: '查询单条日志',
    description: '根据ID查询单条日志详情',
  })
  @ApiParam({ name: 'id', description: '日志ID', type: String })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '查询成功',
    type: WorkflowExecutionLog,
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: '日志不存在' })
  async findOne(@Param('id') id: string): Promise<WorkflowExecutionLog> {
    return this.logService.findOne(id);
  }

  @Get('execution/:executionId/level/:level')
  @ApiOperation({
    summary: '按级别查询日志',
    description: '查询指定执行实例中特定级别的日志',
  })
  @ApiParam({ name: 'executionId', description: '执行ID', type: String })
  @ApiParam({ name: 'level', description: '日志级别', enum: LogLevel })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '查询成功',
    type: [WorkflowExecutionLog],
  })
  async findByLevel(
    @Param('executionId') executionId: string,
    @Param('level') level: LogLevel,
  ): Promise<WorkflowExecutionLog[]> {
    return this.logService.findByLevel(executionId, level);
  }

  @Get('execution/:executionId/node/:nodeId')
  @ApiOperation({
    summary: '按节点查询日志',
    description: '查询指定执行实例中特定节点的日志',
  })
  @ApiParam({ name: 'executionId', description: '执行ID', type: String })
  @ApiParam({ name: 'nodeId', description: '节点ID', type: String })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '查询成功',
    type: [WorkflowExecutionLog],
  })
  async findByNode(
    @Param('executionId') executionId: string,
    @Param('nodeId') nodeId: string,
  ): Promise<WorkflowExecutionLog[]> {
    return this.logService.findByNode(executionId, nodeId);
  }

  @Get('trace/:traceId')
  @ApiOperation({
    summary: '按traceId查询日志',
    description: '根据追踪ID查询相关日志，支持分页和筛选',
  })
  @ApiParam({ name: 'traceId', description: '追踪ID', type: String })
  @ApiQuery({
    name: 'page',
    required: false,
    description: '页码',
    type: Number,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: '每页数量',
    type: Number,
  })
  @ApiQuery({
    name: 'logLevel',
    required: false,
    description: '日志级别',
    enum: LogLevel,
  })
  @ApiQuery({
    name: 'category',
    required: false,
    description: '日志分类',
    enum: LogCategory,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '查询成功',
  })
  async findByTraceId(
    @Param('traceId') traceId: string,
    @Query()
    query: PaginationDto & { logLevel?: LogLevel; category?: LogCategory },
  ): Promise<{
    data: WorkflowExecutionLog[];
    total: number;
    page: number;
    limit: number;
  }> {
    return this.logService.findByTraceId(traceId, query);
  }

  @Get('execution/:executionId/category/:category')
  @ApiOperation({
    summary: '按分类查询日志',
    description: '查询指定执行实例中特定分类的日志',
  })
  @ApiParam({ name: 'executionId', description: '执行ID', type: String })
  @ApiParam({ name: 'category', description: '日志分类', enum: LogCategory })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '查询成功',
    type: [WorkflowExecutionLog],
  })
  async findByCategory(
    @Param('executionId') executionId: string,
    @Param('category') category: LogCategory,
  ): Promise<WorkflowExecutionLog[]> {
    return this.logService.findByCategory(executionId, category);
  }

  @Delete('execution/:executionId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '删除执行日志',
    description: '删除指定执行实例的所有日志',
  })
  @ApiParam({ name: 'executionId', description: '执行ID', type: String })
  @ApiResponse({ status: HttpStatus.OK, description: '删除成功' })
  async removeByExecution(
    @Param('executionId') executionId: string,
  ): Promise<{ deleted: number }> {
    return this.logService.removeByExecution(executionId);
  }
}
