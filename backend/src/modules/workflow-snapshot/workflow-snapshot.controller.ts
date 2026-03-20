import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { OperateLog } from '@/common/annotations';
import { WorkflowSnapshotService } from '@/modules/workflow-snapshot/workflow-snapshot.service';
import { CreateWorkflowSnapshotDto } from '@/modules/workflow-snapshot/dto/create-workflow-snapshot.dto';
import { WorkflowSnapshot } from '@/modules/workflow-snapshot/entities/workflow-snapshot.entity';

@ApiTags('workflow-snapshot')
@Controller('workflow-snapshot')
export class WorkflowSnapshotController {
  constructor(private readonly snapshotService: WorkflowSnapshotService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @OperateLog({ description: '创建工作流快照', module: '版本快照' })
  @ApiOperation({
    summary: '创建工作流快照',
    description: '保存指定版本的工作流定义快照',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: '快照创建成功',
    type: WorkflowSnapshot,
  })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: '请求参数无效' })
  create(
    @Body() createDto: CreateWorkflowSnapshotDto,
  ): Promise<WorkflowSnapshot> {
    return this.snapshotService.create(createDto);
  }

  @Post('draft/:workflowId')
  @HttpCode(HttpStatus.CREATED)
  @OperateLog({ description: '保存草稿快照', module: '版本快照' })
  @ApiOperation({
    summary: '保存草稿快照',
    description: '保存工作流草稿快照（不创建版本）',
  })
  @ApiParam({ name: 'workflowId', description: '工作流ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: '草稿快照保存成功',
    type: WorkflowSnapshot,
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: '工作流不存在' })
  saveDraft(
    @Param('workflowId') workflowId: string,
    @Body() body: { definition: Record<string, any>; versionId?: string },
  ): Promise<WorkflowSnapshot> {
    return this.snapshotService.saveDraft(
      workflowId,
      body.definition,
      body.versionId,
    );
  }

  @Get('draft/:workflowId')
  @OperateLog({ description: '获取草稿快照', module: '版本快照' })
  @ApiOperation({
    summary: '获取草稿快照',
    description: '获取工作流的草稿快照',
  })
  @ApiParam({ name: 'workflowId', description: '工作流ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '查询成功',
    type: WorkflowSnapshot,
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: '草稿快照不存在' })
  getDraft(
    @Param('workflowId') workflowId: string,
  ): Promise<WorkflowSnapshot | null> {
    return this.snapshotService.getDraft(workflowId);
  }

  @Get('version/:versionId')
  @OperateLog({ description: '按版本查询快照', module: '版本快照' })
  @ApiOperation({
    summary: '查询版本快照',
    description: '根据版本ID查询对应的工作流快照',
  })
  @ApiParam({ name: 'versionId', description: '版本ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '查询成功',
    type: WorkflowSnapshot,
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: '快照不存在' })
  findByVersion(
    @Param('versionId') versionId: string,
  ): Promise<WorkflowSnapshot | null> {
    return this.snapshotService.findByVersion(versionId);
  }

  @Get('workflow/:workflowId')
  @OperateLog({ description: '查询工作流快照列表', module: '版本快照' })
  @ApiOperation({
    summary: '查询工作流快照列表',
    description: '根据工作流ID查询所有快照',
  })
  @ApiParam({ name: 'workflowId', description: '工作流ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '查询成功',
    type: [WorkflowSnapshot],
  })
  findByWorkflow(
    @Param('workflowId') workflowId: string,
  ): Promise<WorkflowSnapshot[]> {
    return this.snapshotService.findByWorkflow(workflowId);
  }

  @Get('restore/:versionId')
  @OperateLog({ description: '恢复快照版本', module: '版本快照' })
  @ApiOperation({
    summary: '恢复快照',
    description: '恢复指定版本的工作流定义快照',
  })
  @ApiParam({ name: 'versionId', description: '版本ID', type: 'string' })
  @ApiResponse({ status: HttpStatus.OK, description: '恢复成功' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: '快照不存在' })
  restore(@Param('versionId') versionId: string): Promise<Record<string, any>> {
    return this.snapshotService.restore(versionId);
  }

  @Get(':id')
  @OperateLog({ description: '查询快照详情', module: '版本快照' })
  @ApiOperation({ summary: '查询单个快照', description: '根据快照ID查询详情' })
  @ApiParam({ name: 'id', description: '快照ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '查询成功',
    type: WorkflowSnapshot,
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: '快照不存在' })
  findOne(@Param('id') id: string): Promise<WorkflowSnapshot> {
    return this.snapshotService.findOne(id);
  }
}
