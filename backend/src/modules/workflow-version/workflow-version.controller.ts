import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { OperateLog } from '@/common/annotations';
import { CreateWorkflowVersionDto } from '@/modules/workflow-version/dto/create-workflow-version.dto';
import { WorkflowVersion } from '@/modules/workflow-version/entities/workflow-version.entity';
import { WorkflowVersionService } from '@/modules/workflow-version/workflow-version.service';

@ApiTags('workflow-version')
@Controller('workflow-version')
export class WorkflowVersionController {
  constructor(
    private readonly workflowVersionService: WorkflowVersionService,
  ) {}

  @Post(':workflowId')
  @OperateLog({ description: '创建工作流版本', module: '版本管理' })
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
  @OperateLog({ description: '查询工作流版本列表', module: '版本管理' })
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
  @OperateLog({ description: '查询版本详情', module: '版本管理' })
  @ApiOperation({ summary: '查询单个版本' })
  @ApiParam({ name: 'id', description: '版本ID' })
  @ApiResponse({ status: 200, description: '查询成功', type: WorkflowVersion })
  @ApiResponse({ status: 404, description: '版本不存在' })
  async findOne(@Param('id') id: string): Promise<WorkflowVersion> {
    return await this.workflowVersionService.findOne(id);
  }

  @Get('workflow/:workflowId/latest')
  @OperateLog({ description: '查询最新版本', module: '版本管理' })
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
  @OperateLog({ description: '查询已发布版本', module: '版本管理' })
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
  @OperateLog({ description: '回滚工作流版本', module: '版本管理' })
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
  @OperateLog({ description: '复制工作流版本', module: '版本管理' })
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
}
