import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { WorkflowNodeService } from './workflow-node.service';
import { CreateWorkflowNodeDto } from './dto/create-workflow-node.dto';
import { UpdateWorkflowNodeDto } from './dto/update-workflow-node.dto';
import { WorkflowNode } from './entities/workflow-node.entity';

@ApiTags('workflow-node')
@Controller('workflow-node')
export class WorkflowNodeController {
  constructor(private readonly workflowNodeService: WorkflowNodeService) {}

  @Post()
  @ApiOperation({ summary: '创建节点' })
  @ApiResponse({ status: 201, description: '节点创建成功', type: WorkflowNode })
  @ApiResponse({ status: 400, description: '请求参数错误' })
  create(
    @Body() createWorkflowNodeDto: CreateWorkflowNodeDto,
  ): Promise<WorkflowNode> {
    return this.workflowNodeService.create(
      createWorkflowNodeDto.versionId,
      createWorkflowNodeDto,
    );
  }

  @Post('batch')
  @ApiOperation({ summary: '批量创建节点' })
  @ApiResponse({
    status: 201,
    description: '节点批量创建成功',
    type: [WorkflowNode],
  })
  @ApiResponse({ status: 400, description: '请求参数错误' })
  createBatch(
    @Body() body: { versionId: string; nodes: CreateWorkflowNodeDto[] },
  ): Promise<WorkflowNode[]> {
    return this.workflowNodeService.createBatch(body.versionId, body.nodes);
  }

  @Get('version/:versionId')
  @ApiOperation({ summary: '查询版本节点列表' })
  @ApiParam({ name: 'versionId', description: '版本ID' })
  @ApiResponse({ status: 200, description: '查询成功', type: [WorkflowNode] })
  findByVersion(
    @Param('versionId') versionId: string,
  ): Promise<WorkflowNode[]> {
    return this.workflowNodeService.findByVersion(versionId);
  }

  @Get(':id')
  @ApiOperation({ summary: '查询单个节点' })
  @ApiParam({ name: 'id', description: '节点ID' })
  @ApiResponse({ status: 200, description: '查询成功', type: WorkflowNode })
  @ApiResponse({ status: 404, description: '节点不存在' })
  findOne(@Param('id') id: string): Promise<WorkflowNode> {
    return this.workflowNodeService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新节点' })
  @ApiParam({ name: 'id', description: '节点ID' })
  @ApiResponse({ status: 200, description: '更新成功', type: WorkflowNode })
  @ApiResponse({ status: 404, description: '节点不存在' })
  update(
    @Param('id') id: string,
    @Body() updateWorkflowNodeDto: UpdateWorkflowNodeDto,
  ): Promise<WorkflowNode> {
    return this.workflowNodeService.update(id, updateWorkflowNodeDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除节点' })
  @ApiParam({ name: 'id', description: '节点ID' })
  @ApiResponse({ status: 200, description: '删除成功' })
  @ApiResponse({ status: 404, description: '节点不存在' })
  async remove(@Param('id') id: string): Promise<{ message: string }> {
    await this.workflowNodeService.remove(id);
    return { message: '节点删除成功' };
  }
}
