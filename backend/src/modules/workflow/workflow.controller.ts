import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus
} from '@nestjs/common'
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger'
import { WorkflowService, QueryWorkflowDto, PaginatedResult } from './workflow.service'
import { CreateWorkflowDto } from './dto/create-workflow.dto'
import { UpdateWorkflowDto } from './dto/update-workflow.dto'
import { Workflow, WorkflowStatus } from './entities/workflow.entity'

@ApiTags('workflow')
@Controller('workflow')
export class WorkflowController {
  constructor(private readonly workflowService: WorkflowService) {}

  @Post()
  @ApiOperation({ summary: '创建工作流' })
  @ApiResponse({ status: HttpStatus.CREATED, description: '创建成功', type: Workflow })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: '请求参数错误' })
  async create(@Body() createWorkflowDto: CreateWorkflowDto): Promise<Workflow> {
    return await this.workflowService.create(createWorkflowDto)
  }

  @Get()
  @ApiOperation({ summary: '查询工作流列表' })
  @ApiResponse({ status: HttpStatus.OK, description: '查询成功' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: '页码，默认1' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: '每页数量，默认10' })
  @ApiQuery({ name: 'status', required: false, enum: WorkflowStatus, description: '工作流状态' })
  @ApiQuery({ name: 'creatorId', required: false, type: String, description: '创建者ID' })
  @ApiQuery({ name: 'name', required: false, type: String, description: '工作流名称（模糊搜索）' })
  async findAll(@Query() query: QueryWorkflowDto): Promise<PaginatedResult<Workflow>> {
    return await this.workflowService.findAll(query)
  }

  @Get(':id')
  @ApiOperation({ summary: '查询单个工作流' })
  @ApiResponse({ status: HttpStatus.OK, description: '查询成功', type: Workflow })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: '工作流不存在' })
  async findOne(@Param('id') id: string): Promise<Workflow> {
    return await this.workflowService.findOne(id)
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新工作流' })
  @ApiResponse({ status: HttpStatus.OK, description: '更新成功', type: Workflow })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: '工作流不存在' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: '请求参数错误' })
  async update(
    @Param('id') id: string,
    @Body() updateWorkflowDto: UpdateWorkflowDto
  ): Promise<Workflow> {
    return await this.workflowService.update(id, updateWorkflowDto)
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '删除工作流' })
  @ApiResponse({ status: HttpStatus.NO_CONTENT, description: '删除成功' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: '工作流不存在' })
  async remove(@Param('id') id: string): Promise<void> {
    await this.workflowService.remove(id)
  }

  @Post(':id/publish')
  @ApiOperation({ summary: '发布工作流' })
  @ApiResponse({ status: HttpStatus.OK, description: '发布成功', type: Workflow })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: '工作流不存在' })
  async publish(
    @Param('id') id: string,
    @Body('userId') userId: string,
    @Body('userName') userName: string
  ): Promise<Workflow> {
    return await this.workflowService.publish(id, userId, userName)
  }

  @Post(':id/archive')
  @ApiOperation({ summary: '归档工作流' })
  @ApiResponse({ status: HttpStatus.OK, description: '归档成功', type: Workflow })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: '工作流不存在' })
  async archive(
    @Param('id') id: string,
    @Body('userId') userId: string,
    @Body('userName') userName: string
  ): Promise<Workflow> {
    return await this.workflowService.archive(id, userId, userName)
  }
}
