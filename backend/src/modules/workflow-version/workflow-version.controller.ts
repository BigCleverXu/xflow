import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { WorkflowVersionService } from './workflow-version.service';
import { CreateWorkflowVersionDto } from './dto/create-workflow-version.dto';
import { WorkflowVersion } from './entities/workflow-version.entity';
import { Workflow } from '../workflow/entities/workflow.entity';

@ApiTags('workflow-version')
@Controller('workflow-version')
export class WorkflowVersionController {
  constructor(
    private readonly workflowVersionService: WorkflowVersionService,
  ) {}

  @Post(':workflowId')
  @ApiOperation({ summary: '创建新版本' })
  @ApiParam({ name: 'workflowId', description: '工作流ID' })
  @ApiResponse({ status: 201, description: '创建成功', type: WorkflowVersion })
  @ApiResponse({ status: 404, description: '工作流不存在' })
  @ApiResponse({ status: 400, description: '版本号已存在' })
  async create(
    @Param('workflowId') workflowId: string,
    @Body() createWorkflowVersionDto: CreateWorkflowVersionDto,
  ): Promise<WorkflowVersion> {
    return await this.workflowVersionService.create(
      workflowId,
      createWorkflowVersionDto,
    );
  }

  @Get('workflow/:workflowId')
  @ApiOperation({ summary: '查询工作流版本列表' })
  @ApiParam({ name: 'workflowId', description: '工作流ID' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
    type: [WorkflowVersion],
  })
  @ApiResponse({ status: 404, description: '工作流不存在' })
  async findByWorkflow(
    @Param('workflowId') workflowId: string,
  ): Promise<WorkflowVersion[]> {
    return await this.workflowVersionService.findByWorkflow(workflowId);
  }

  @Get(':id')
  @ApiOperation({ summary: '查询单个版本' })
  @ApiParam({ name: 'id', description: '版本ID' })
  @ApiResponse({ status: 200, description: '查询成功', type: WorkflowVersion })
  @ApiResponse({ status: 404, description: '版本不存在' })
  async findOne(@Param('id') id: string): Promise<WorkflowVersion> {
    return await this.workflowVersionService.findOne(id);
  }

  @Get('workflow/:workflowId/latest')
  @ApiOperation({ summary: '查询最新版本' })
  @ApiParam({ name: 'workflowId', description: '工作流ID' })
  @ApiResponse({ status: 200, description: '查询成功', type: WorkflowVersion })
  @ApiResponse({ status: 404, description: '工作流不存在或没有版本' })
  async findLatest(
    @Param('workflowId') workflowId: string,
  ): Promise<WorkflowVersion> {
    return await this.workflowVersionService.findLatest(workflowId);
  }

  @Get('workflow/:workflowId/published')
  @ApiOperation({ summary: '查询已发布版本' })
  @ApiParam({ name: 'workflowId', description: '工作流ID' })
  @ApiResponse({ status: 200, description: '查询成功', type: WorkflowVersion })
  @ApiResponse({ status: 404, description: '工作流不存在' })
  async findPublished(
    @Param('workflowId') workflowId: string,
  ): Promise<WorkflowVersion | null> {
    return await this.workflowVersionService.findPublished(workflowId);
  }

  @Post('rollback/:workflowId/:versionNumber')
  @ApiOperation({ summary: '版本回溯' })
  @ApiParam({ name: 'workflowId', description: '工作流ID' })
  @ApiParam({ name: 'versionNumber', description: '版本号' })
  @ApiResponse({ status: 200, description: '回溯成功' })
  @ApiResponse({ status: 404, description: '工作流、版本或快照不存在' })
  async rollback(
    @Param('workflowId') workflowId: string,
    @Param('versionNumber', ParseIntPipe) versionNumber: number,
  ): Promise<Record<string, any>> {
    return await this.workflowVersionService.rollback(
      workflowId,
      versionNumber,
    );
  }

  @Post('copy/:workflowId/:versionNumber')
  @ApiOperation({ summary: '复制版本' })
  @ApiParam({ name: 'workflowId', description: '工作流ID' })
  @ApiParam({ name: 'versionNumber', description: '版本号' })
  @ApiResponse({ status: 201, description: '复制成功', type: WorkflowVersion })
  @ApiResponse({ status: 404, description: '工作流、版本或快照不存在' })
  async copy(
    @Param('workflowId') workflowId: string,
    @Param('versionNumber', ParseIntPipe) versionNumber: number,
  ): Promise<WorkflowVersion> {
    return await this.workflowVersionService.copyVersion(
      workflowId,
      versionNumber,
    );
  }

  @Post('publish/:workflowId/:versionNumber')
  @ApiOperation({ summary: '发布版本' })
  @ApiParam({ name: 'workflowId', description: '工作流ID' })
  @ApiParam({ name: 'versionNumber', description: '版本号' })
  @ApiResponse({ status: 200, description: '发布成功', type: Workflow })
  @ApiResponse({ status: 404, description: '工作流或版本不存在' })
  @ApiResponse({ status: 400, description: '该版本已处于发布状态' })
  async publish(
    @Param('workflowId') workflowId: string,
    @Param('versionNumber', ParseIntPipe) versionNumber: number,
  ): Promise<Workflow> {
    return await this.workflowVersionService.publishVersion(
      workflowId,
      versionNumber,
    );
  }
}
