import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkflowNode } from './entities/workflow-node.entity';
import { CreateWorkflowNodeDto } from './dto/create-workflow-node.dto';
import { UpdateWorkflowNodeDto } from './dto/update-workflow-node.dto';

@Injectable()
export class WorkflowNodeService {
  constructor(
    @InjectRepository(WorkflowNode)
    private readonly workflowNodeRepository: Repository<WorkflowNode>,
  ) {}

  async create(
    versionId: string,
    createWorkflowNodeDto: CreateWorkflowNodeDto,
  ): Promise<WorkflowNode> {
    const node = this.workflowNodeRepository.create({
      ...createWorkflowNodeDto,
      versionId,
    });
    return await this.workflowNodeRepository.save(node);
  }

  async createBatch(
    versionId: string,
    nodes: CreateWorkflowNodeDto[],
  ): Promise<WorkflowNode[]> {
    const nodeEntities = nodes.map((nodeDto) =>
      this.workflowNodeRepository.create({
        ...nodeDto,
        versionId,
      }),
    );
    return await this.workflowNodeRepository.save(nodeEntities);
  }

  async findByVersion(versionId: string): Promise<WorkflowNode[]> {
    return await this.workflowNodeRepository.find({
      where: { versionId },
      order: { nodeOrder: 'ASC' },
    });
  }

  async findOne(id: string): Promise<WorkflowNode> {
    const node = await this.workflowNodeRepository.findOne({
      where: { id },
    });
    if (!node) {
      throw new NotFoundException(`WorkflowNode with id "${id}" not found`);
    }
    return node;
  }

  async update(
    id: string,
    updateWorkflowNodeDto: UpdateWorkflowNodeDto,
  ): Promise<WorkflowNode> {
    const node = await this.findOne(id);
    Object.assign(node, updateWorkflowNodeDto);
    return await this.workflowNodeRepository.save(node);
  }

  async remove(id: string): Promise<void> {
    const node = await this.findOne(id);
    await this.workflowNodeRepository.remove(node);
  }

  async removeByVersion(versionId: string): Promise<void> {
    await this.workflowNodeRepository.delete({ versionId });
  }
}
