import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkflowSnapshot } from './entities/workflow-snapshot.entity';
import { WorkflowVersion } from '../workflow-version/entities/workflow-version.entity';
import { Workflow } from '../workflow/entities/workflow.entity';
import { CreateWorkflowSnapshotDto } from './dto/create-workflow-snapshot.dto';

@Injectable()
export class WorkflowSnapshotService {
  constructor(
    @InjectRepository(WorkflowSnapshot)
    private readonly snapshotRepository: Repository<WorkflowSnapshot>,
    @InjectRepository(WorkflowVersion)
    private readonly versionRepository: Repository<WorkflowVersion>,
    @InjectRepository(Workflow)
    private readonly workflowRepository: Repository<Workflow>,
  ) {}

  async create(
    createDto: CreateWorkflowSnapshotDto,
  ): Promise<WorkflowSnapshot> {
    if (createDto.versionId) {
      const existingSnapshot = await this.snapshotRepository.findOne({
        where: { versionId: createDto.versionId },
      });
      if (existingSnapshot) {
        existingSnapshot.definition = createDto.definition;
        existingSnapshot.workflowId = createDto.workflowId;
        return this.snapshotRepository.save(existingSnapshot);
      }
    }

    const snapshot = this.snapshotRepository.create({
      versionId: createDto.versionId,
      workflowId: createDto.workflowId,
      definition: createDto.definition,
    });
    return this.snapshotRepository.save(snapshot);
  }

  async saveDraft(
    workflowId: string,
    definition: Record<string, any>,
  ): Promise<WorkflowSnapshot> {
    const workflow = await this.workflowRepository.findOne({
      where: { id: workflowId },
    });
    if (!workflow) {
      throw new NotFoundException(`工作流 ${workflowId} 不存在`);
    }

    const existingDraft = await this.snapshotRepository.findOne({
      where: { workflowId, versionId: null as any },
    });

    if (existingDraft) {
      existingDraft.definition = definition;
      return this.snapshotRepository.save(existingDraft);
    }

    const snapshot = this.snapshotRepository.create({
      workflowId,
      definition,
    });
    return this.snapshotRepository.save(snapshot);
  }

  async getDraft(workflowId: string): Promise<WorkflowSnapshot | null> {
    return this.snapshotRepository.findOne({
      where: { workflowId, versionId: null as any },
    });
  }

  async findByVersion(versionId: string): Promise<WorkflowSnapshot | null> {
    return this.snapshotRepository.findOne({
      where: { versionId },
      relations: ['version', 'workflow'],
    });
  }

  async findByWorkflow(workflowId: string): Promise<WorkflowSnapshot[]> {
    return this.snapshotRepository.find({
      where: { workflowId },
      relations: ['version'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<WorkflowSnapshot> {
    const snapshot = await this.snapshotRepository.findOne({
      where: { id },
      relations: ['version', 'workflow'],
    });
    if (!snapshot) {
      throw new NotFoundException(`Workflow snapshot with id ${id} not found`);
    }
    return snapshot;
  }

  async restore(versionId: string): Promise<Record<string, any>> {
    const snapshot = await this.snapshotRepository.findOne({
      where: { versionId },
      relations: ['version', 'workflow'],
    });
    if (!snapshot) {
      throw new NotFoundException(
        `Workflow snapshot for version ${versionId} not found`,
      );
    }
    return snapshot.definition;
  }
}
