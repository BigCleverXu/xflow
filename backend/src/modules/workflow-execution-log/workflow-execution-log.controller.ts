import {
  Controller,
  Get,
  Post,
  Body,
  Param,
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
import { OperateLog } from '@/common/annotations';
import { WorkflowExecutionLogService } from './workflow-execution-log.service';
import { CreateWorkflowExecutionLogDto } from './dto/create-workflow-execution-log.dto';
import { BatchCreateLogDto } from './dto/batch-create-log.dto';
import {
  WorkflowExecutionLog,
  LogLevel,
  LogCategory,
} from './entities/workflow-execution-log.entity';
import { PaginationDto } from '@/common/dto/pagination.dto';

@ApiTags('workflow-execution-log')
@Controller('workflow-execution-log')
export class WorkflowExecutionLogController {
  constructor(private readonly logService: WorkflowExecutionLogService) {}

  @Post()
  @OperateLog({ description: '创建工作流执行日志', module: '日志管理' })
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
  @OperateLog({ description: '批量创建工作流执行日志', module: '日志管理' })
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
  @OperateLog({ description: '查询执行日志列表', module: '日志管理' })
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
    items: WorkflowExecutionLog[];
    total: number;
    page: number;
    limit: number;
  }> {
    return this.logService.findByExecution(executionId, query);
  }

  @Get('execution/:executionId/all')
  @OperateLog({ description: '查询所有执行日志', module: '日志管理' })
  @ApiOperation({
    summary: '查询执行日志列表（不分页）',
    description: '查询指定执行实例的所有日志，支持按日志级别筛选',
  })
  @ApiParam({ name: 'executionId', description: '执行ID', type: String })
  @ApiQuery({
    name: 'logLevel',
    required: false,
    description: '日志级别',
    enum: LogLevel,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '查询成功',
    schema: {
      type: 'object',
      properties: {
        items: {
          type: 'array',
          items: { $ref: '#/components/schemas/WorkflowExecutionLog' },
        },
      },
    },
  })
  async findAllByExecution(
    @Param('executionId') executionId: string,
    @Query('logLevel') logLevel?: LogLevel,
  ): Promise<{ items: WorkflowExecutionLog[] }> {
    return this.logService.findAllByExecution(executionId, logLevel);
  }

  @Get('instance/:instanceId')
  @OperateLog({ description: '按实例查询日志', module: '日志管理' })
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
  @ApiQuery({
    name: 'search',
    required: false,
    description: '搜索关键词',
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
      search?: string;
    },
  ): Promise<{
    items: WorkflowExecutionLog[];
    total: number;
    page: number;
    limit: number;
  }> {
    return this.logService.findByInstanceId(instanceId, query);
  }
}
