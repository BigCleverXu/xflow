import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkflowSnapshot } from './entities/workflow-snapshot.entity';
import {
  WorkflowVersion,
  WorkflowVersionStatus,
} from '../workflow-version/entities/workflow-version.entity';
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
    versionId?: string,
  ): Promise<WorkflowSnapshot> {
    const workflow = await this.workflowRepository.findOne({
      where: { id: workflowId },
    });
    if (!workflow) {
      throw new NotFoundException(`工作流 ${workflowId} 不存在`);
    }

    if (versionId) {
      const version = await this.versionRepository.findOne({
        where: { id: versionId },
      });
      if (!version) {
        throw new NotFoundException(`版本 ${versionId} 不存在`);
      }
      if (version.status === WorkflowVersionStatus.PUBLISHED) {
        throw new BadRequestException('已发布的版本无法保存');
      }

      const existingSnapshot = await this.snapshotRepository.findOne({
        where: { versionId },
      });

      if (existingSnapshot) {
        existingSnapshot.definition = definition;
        return this.snapshotRepository.save(existingSnapshot);
      }

      const snapshot = this.snapshotRepository.create({
        workflowId,
        versionId,
        definition,
      });
      return this.snapshotRepository.save(snapshot);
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
