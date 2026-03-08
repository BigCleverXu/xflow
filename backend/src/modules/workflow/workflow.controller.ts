import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import {
  WorkflowService,
  QueryWorkflowDto,
  PaginatedResult,
  ExecutionInfoResult,
} from './workflow.service';
import { CreateWorkflowDto } from './dto/create-workflow.dto';
import { UpdateWorkflowDto } from './dto/update-workflow.dto';
import {
  ExecuteWorkflowDto,
  ExecuteWorkflowResponseDto,
} from './dto/execute-workflow.dto';
import { Workflow, WorkflowStatus } from './entities/workflow.entity';

@ApiTags('workflow')
@Controller('workflow')
export class WorkflowController {
  constructor(private readonly workflowService: WorkflowService) {}

  @Post()
  @ApiOperation({ summary: '创建工作流' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: '创建成功',
    type: Workflow,
  })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: '请求参数错误' })
  async create(
    @Body() createWorkflowDto: CreateWorkflowDto,
  ): Promise<Workflow> {
    return await this.workflowService.create(createWorkflowDto);
  }

  @Get()
  @ApiOperation({ summary: '查询工作流列表' })
  @ApiResponse({ status: HttpStatus.OK, description: '查询成功' })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: '页码，默认1',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: '每页数量，默认10',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: WorkflowStatus,
    description: '工作流状态',
  })
  @ApiQuery({
    name: 'creatorId',
    required: false,
    type: String,
    description: '创建者ID',
  })
  @ApiQuery({
    name: 'name',
    required: false,
    type: String,
    description: '工作流名称（模糊搜索）',
  })
  async findAll(
    @Query() query: QueryWorkflowDto,
  ): Promise<PaginatedResult<Workflow>> {
    return await this.workflowService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '查询单个工作流' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '查询成功',
    type: Workflow,
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: '工作流不存在' })
  async findOne(@Param('id') id: string): Promise<Workflow> {
    return await this.workflowService.findOne(id);
  }

  @Get(':id/execution-info')
  @ApiOperation({ summary: '获取工作流执行信息' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '查询成功',
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: '工作流不存在' })
  async getExecutionInfo(
    @Param('id') id: string,
  ): Promise<ExecutionInfoResult> {
    return await this.workflowService.getExecutionInfo(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新工作流' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '更新成功',
    type: Workflow,
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: '工作流不存在' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: '请求参数错误' })
  async update(
    @Param('id') id: string,
    @Body() updateWorkflowDto: UpdateWorkflowDto,
  ): Promise<Workflow> {
    return await this.workflowService.update(id, updateWorkflowDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除工作流' })
  @ApiResponse({ status: HttpStatus.OK, description: '删除成功' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: '工作流不存在' })
  async remove(@Param('id') id: string): Promise<null> {
    await this.workflowService.remove(id);
    return null;
  }

  @Post(':id/copy')
  @ApiOperation({ summary: '复制工作流' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: '复制成功',
    type: Workflow,
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: '工作流不存在' })
  async copy(
    @Param('id') id: string,
    @Body() body: { creatorId: string; creatorName: string },
  ): Promise<Workflow> {
    return await this.workflowService.copy(
      id,
      body.creatorId,
      body.creatorName,
    );
  }

  @Post(':id/publish')
  @ApiOperation({ summary: '发布工作流' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '发布成功',
    type: Workflow,
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: '工作流不存在' })
  @ApiQuery({
    name: 'versionNumber',
    required: false,
    type: Number,
    description: '要发布的版本号，不传则发布当前最新版本',
  })
  async publish(
    @Param('id') id: string,
    @Query('versionNumber') versionNumber?: number,
  ): Promise<Workflow> {
    return await this.workflowService.publish(id, versionNumber);
  }

  @Post(':id/execute')
  @ApiOperation({ summary: '执行工作流' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '执行成功',
    type: ExecuteWorkflowResponseDto,
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: '工作流不存在' })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: '工作流未发布或参数错误',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: '执行失败',
  })
  async execute(
    @Param('id') id: string,
    @Body() executeWorkflowDto: ExecuteWorkflowDto,
  ): Promise<ExecuteWorkflowResponseDto> {
    const result = await this.workflowService.execute(id, executeWorkflowDto);
    return {
      code: HttpStatus.OK,
      message: '执行成功',
      data: {
        executionId: result.executionId,
        status: result.status,
        output: result.output,
        startTime: result.startTime.toISOString(),
        endTime: result.endTime.toISOString(),
      },
    };
  }

  @Post('instance/:instanceId/execute')
  @ApiOperation({ summary: '通过实例ID执行工作流' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '执行成功',
    type: ExecuteWorkflowResponseDto,
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: '工作流不存在' })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: '工作流未发布或参数错误',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: '执行失败',
  })
  async executeByInstanceId(
    @Param('instanceId') instanceId: string,
    @Body() executeWorkflowDto: ExecuteWorkflowDto,
  ): Promise<ExecuteWorkflowResponseDto> {
    const workflow = await this.workflowService.findByInstanceId(instanceId);
    const result = await this.workflowService.execute(
      workflow.id,
      executeWorkflowDto,
    );
    return {
      code: HttpStatus.OK,
      message: '执行成功',
      data: {
        executionId: result.executionId,
        status: result.status,
        output: result.output,
        startTime: result.startTime.toISOString(),
        endTime: result.endTime.toISOString(),
      },
    };
  }

  @Get('instance/:instanceId/execution-info')
  @ApiOperation({ summary: '通过实例ID获取工作流执行信息' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '查询成功',
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: '工作流不存在' })
  async getExecutionInfoByInstanceId(
    @Param('instanceId') instanceId: string,
  ): Promise<ExecutionInfoResult> {
    const workflow = await this.workflowService.findByInstanceId(instanceId);
    return await this.workflowService.getExecutionInfo(workflow.id);
  }
}
