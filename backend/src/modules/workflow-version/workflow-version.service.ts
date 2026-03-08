import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import {
  WorkflowVersion,
  WorkflowVersionStatus,
} from './entities/workflow-version.entity';
import {
  Workflow,
  WorkflowStatus,
  CurrentVersionStatus,
} from '../workflow/entities/workflow.entity';
import { WorkflowSnapshot } from '../workflow-snapshot/entities/workflow-snapshot.entity';
import { CreateWorkflowVersionDto } from './dto/create-workflow-version.dto';
import { WorkflowStatusHistoryService } from '../workflow-status-history/workflow-status-history.service';

@Injectable()
export class WorkflowVersionService {
  constructor(
    @InjectRepository(WorkflowVersion)
    private readonly workflowVersionRepository: Repository<WorkflowVersion>,
    @InjectRepository(Workflow)
    private readonly workflowRepository: Repository<Workflow>,
    @InjectRepository(WorkflowSnapshot)
    private readonly workflowSnapshotRepository: Repository<WorkflowSnapshot>,
    private readonly dataSource: DataSource,
    private readonly statusHistoryService: WorkflowStatusHistoryService,
  ) {}

  async create(
    workflowId: string,
    createWorkflowVersionDto: CreateWorkflowVersionDto,
  ): Promise<WorkflowVersion> {
    const workflow = await this.workflowRepository.findOne({
      where: { id: workflowId },
    });

    if (!workflow) {
      throw new NotFoundException(`工作流 ${workflowId} 不存在`);
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const latestVersion = await queryRunner.manager.findOne(WorkflowVersion, {
        where: { workflowId },
        order: { versionNumber: 'DESC' },
      });

      const nextVersionNumber = latestVersion
        ? latestVersion.versionNumber + 1
        : 1;

      const existingVersion = await queryRunner.manager.findOne(
        WorkflowVersion,
        {
          where: {
            workflowId,
            versionNumber: createWorkflowVersionDto.versionNumber,
          },
        },
      );

      if (existingVersion) {
        throw new BadRequestException(
          `版本号 ${createWorkflowVersionDto.versionNumber} 已存在`,
        );
      }

      const workflowVersion = queryRunner.manager.create(WorkflowVersion, {
        workflowId,
        versionNumber:
          createWorkflowVersionDto.versionNumber || nextVersionNumber,
        description: createWorkflowVersionDto.description,
        creatorId: createWorkflowVersionDto.creatorId,
        creatorName: createWorkflowVersionDto.creatorName,
        status: WorkflowVersionStatus.DRAFT,
      });

      const savedVersion = await queryRunner.manager.save(workflowVersion);

      workflow.currentVersion = savedVersion.versionNumber;
      workflow.currentVersionStatus = CurrentVersionStatus.DRAFT;
      await queryRunner.manager.save(workflow);

      await queryRunner.commitTransaction();

      return savedVersion;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findByWorkflow(workflowId: string): Promise<WorkflowVersion[]> {
    const workflow = await this.workflowRepository.findOne({
      where: { id: workflowId },
    });

    if (!workflow) {
      throw new NotFoundException(`工作流 ${workflowId} 不存在`);
    }

    return await this.workflowVersionRepository.find({
      where: { workflowId },
      order: { versionNumber: 'DESC' },
    });
  }

  async findOne(id: string): Promise<WorkflowVersion> {
    const version = await this.workflowVersionRepository.findOne({
      where: { id },
      relations: ['workflow'],
    });

    if (!version) {
      throw new NotFoundException(`版本 ${id} 不存在`);
    }

    return version;
  }

  async findLatest(workflowId: string): Promise<WorkflowVersion> {
    const workflow = await this.workflowRepository.findOne({
      where: { id: workflowId },
    });

    if (!workflow) {
      throw new NotFoundException(`工作流 ${workflowId} 不存在`);
    }

    const latestVersion = await this.workflowVersionRepository.findOne({
      where: { workflowId },
      order: { versionNumber: 'DESC' },
    });

    if (!latestVersion) {
      throw new NotFoundException(`工作流 ${workflowId} 没有任何版本`);
    }

    return latestVersion;
  }

  async findPublished(workflowId: string): Promise<WorkflowVersion | null> {
    const workflow = await this.workflowRepository.findOne({
      where: { id: workflowId },
    });

    if (!workflow) {
      throw new NotFoundException(`工作流 ${workflowId} 不存在`);
    }

    const publishedVersion = await this.workflowVersionRepository.findOne({
      where: { workflowId, status: WorkflowVersionStatus.PUBLISHED },
      order: { createdAt: 'DESC' },
    });

    return publishedVersion;
  }

  async rollback(
    workflowId: string,
    versionNumber: number,
  ): Promise<Record<string, any>> {
    const workflow = await this.workflowRepository.findOne({
      where: { id: workflowId },
    });

    if (!workflow) {
      throw new NotFoundException(`工作流 ${workflowId} 不存在`);
    }

    const targetVersion = await this.workflowVersionRepository.findOne({
      where: { workflowId, versionNumber },
    });

    if (!targetVersion) {
      throw new NotFoundException(
        `工作流 ${workflowId} 不存在版本号 ${versionNumber}`,
      );
    }

    const snapshot = await this.workflowSnapshotRepository.findOne({
      where: { versionId: targetVersion.id },
    });

    if (!snapshot) {
      throw new NotFoundException(`版本 ${versionNumber} 没有对应的快照数据`);
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      workflow.currentVersion = versionNumber;
      await queryRunner.manager.save(workflow);

      await queryRunner.commitTransaction();

      return snapshot.definition;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async copyVersion(
    workflowId: string,
    versionNumber: number,
  ): Promise<WorkflowVersion> {
    const workflow = await this.workflowRepository.findOne({
      where: { id: workflowId },
    });

    if (!workflow) {
      throw new NotFoundException(`工作流 ${workflowId} 不存在`);
    }

    const sourceVersion = await this.workflowVersionRepository.findOne({
      where: { workflowId, versionNumber },
    });

    if (!sourceVersion) {
      throw new NotFoundException(
        `工作流 ${workflowId} 不存在版本号 ${versionNumber}`,
      );
    }

    const sourceSnapshot = await this.workflowSnapshotRepository.findOne({
      where: { versionId: sourceVersion.id },
    });

    if (!sourceSnapshot) {
      throw new NotFoundException(`版本 ${versionNumber} 没有对应的快照数据`);
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const latestVersion = await queryRunner.manager.findOne(WorkflowVersion, {
        where: { workflowId },
        order: { versionNumber: 'DESC' },
      });

      const newVersionNumber = latestVersion
        ? latestVersion.versionNumber + 1
        : 1;

      const newVersion = queryRunner.manager.create(WorkflowVersion, {
        workflowId,
        versionNumber: newVersionNumber,
        description: `从版本 ${versionNumber} 复制`,
        creatorId: sourceVersion.creatorId,
        creatorName: sourceVersion.creatorName,
        status: WorkflowVersionStatus.DRAFT,
      });

      const savedVersion = await queryRunner.manager.save(newVersion);

      const newSnapshot = queryRunner.manager.create(WorkflowSnapshot, {
        versionId: savedVersion.id,
        workflowId,
        definition: sourceSnapshot.definition,
      });
      await queryRunner.manager.save(newSnapshot);

      workflow.status = WorkflowStatus.DRAFT;
      workflow.currentVersion = newVersionNumber;
      workflow.currentVersionStatus = CurrentVersionStatus.DRAFT;
      await queryRunner.manager.save(workflow);

      await queryRunner.commitTransaction();

      return savedVersion;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async publishVersion(
    workflowId: string,
    versionNumber: number,
  ): Promise<Workflow> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const workflow = await queryRunner.manager.findOne(Workflow, {
        where: { id: workflowId },
      });

      if (!workflow) {
        throw new NotFoundException(`工作流 ${workflowId} 不存在`);
      }

      const targetVersion = await queryRunner.manager.findOne(WorkflowVersion, {
        where: { workflowId, versionNumber },
      });

      if (!targetVersion) {
        throw new NotFoundException(`版本 ${versionNumber} 不存在`);
      }

      if (targetVersion.status === WorkflowVersionStatus.PUBLISHED) {
        throw new BadRequestException('该版本已处于发布状态');
      }

      const currentPublishedVersion = await queryRunner.manager.findOne(
        WorkflowVersion,
        {
          where: { workflowId, status: WorkflowVersionStatus.PUBLISHED },
        },
      );

      if (currentPublishedVersion) {
        currentPublishedVersion.status = WorkflowVersionStatus.HISTORY;
        await queryRunner.manager.save(currentPublishedVersion);
      }

      targetVersion.status = WorkflowVersionStatus.PUBLISHED;
      await queryRunner.manager.save(targetVersion);

      const previousStatus = workflow.status;
      workflow.status = WorkflowStatus.PUBLISHED;
      workflow.currentVersion = versionNumber;
      workflow.currentVersionStatus = CurrentVersionStatus.PUBLISHED;
      workflow.latestPublishedVersion = versionNumber;
      workflow.latestPublishedAt = new Date();
      await queryRunner.manager.save(workflow);

      await this.statusHistoryService.create(
        workflowId,
        {
          fromStatus: previousStatus,
          toStatus: WorkflowStatus.PUBLISHED,
          changedById: targetVersion.creatorId,
          changedByName: targetVersion.creatorName,
          reason: `发布版本 ${versionNumber}`,
        } as any,
        queryRunner.manager,
      );

      await queryRunner.commitTransaction();
      return workflow;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
