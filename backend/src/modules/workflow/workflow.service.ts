import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, DataSource } from 'typeorm';
import {
  Workflow,
  WorkflowStatus,
  CurrentVersionStatus,
} from './entities/workflow.entity';
import {
  WorkflowVersion,
  WorkflowVersionStatus,
} from '../workflow-version/entities/workflow-version.entity';
import { WorkflowSnapshot } from '../workflow-snapshot/entities/workflow-snapshot.entity';
import { CreateWorkflowDto } from './dto/create-workflow.dto';
import { UpdateWorkflowDto } from './dto/update-workflow.dto';

export interface QueryWorkflowDto {
  page?: number;
  limit?: number;
  status?: WorkflowStatus;
  creatorId?: string;
  name?: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export class WorkflowService {
  constructor(
    @InjectRepository(Workflow)
    private workflowRepository: Repository<Workflow>,
    @InjectRepository(WorkflowVersion)
    private workflowVersionRepository: Repository<WorkflowVersion>,
    @InjectRepository(WorkflowSnapshot)
    private workflowSnapshotRepository: Repository<WorkflowSnapshot>,
    private readonly dataSource: DataSource,
  ) {}

  async create(createWorkflowDto: CreateWorkflowDto): Promise<Workflow> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const workflow = queryRunner.manager.create(Workflow, {
        ...createWorkflowDto,
        status: WorkflowStatus.DRAFT,
        currentVersion: 1,
        currentVersionStatus: CurrentVersionStatus.DRAFT,
      });
      const savedWorkflow = await queryRunner.manager.save(workflow);

      const version = queryRunner.manager.create(WorkflowVersion, {
        workflowId: savedWorkflow.id,
        versionNumber: 1,
        description: '初始版本',
        creatorId: createWorkflowDto.creatorId,
        creatorName: createWorkflowDto.creatorName,
        status: WorkflowVersionStatus.DRAFT,
      });
      const savedVersion = await queryRunner.manager.save(version);

      const defaultDefinition = {
        nodes: [
          {
            id: 'start-node-default',
            type: 'start-node',
            x: 200,
            y: 300,
            text: '开始',
            properties: {
              data: '',
              text: '开始',
            },
          },
          {
            id: 'end-node-default',
            type: 'end-node',
            x: 600,
            y: 300,
            text: '结束',
            properties: {
              data: '',
              text: '结束',
            },
          },
        ],
        edges: [],
      };

      const snapshot = queryRunner.manager.create(WorkflowSnapshot, {
        workflowId: savedWorkflow.id,
        versionId: savedVersion.id,
        definition: defaultDefinition,
      });
      await queryRunner.manager.save(snapshot);

      await queryRunner.commitTransaction();
      return savedWorkflow;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(query: QueryWorkflowDto): Promise<PaginatedResult<Workflow>> {
    const { page = 1, limit = 10, status, creatorId, name } = query;
    const skip = (page - 1) * limit;

    const whereCondition: any = {};
    if (status) {
      whereCondition.status = status;
    }
    if (creatorId) {
      whereCondition.creatorId = creatorId;
    }
    if (name) {
      whereCondition.name = Like(`%${name}%`);
    }

    const [items, total] = await this.workflowRepository.findAndCount({
      where: whereCondition,
      skip,
      take: limit,
      order: {
        createdAt: 'DESC',
      },
    });

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<Workflow> {
    const workflow = await this.workflowRepository.findOne({
      where: { id },
    });
    if (!workflow) {
      throw new NotFoundException(`Workflow with ID "${id}" not found`);
    }
    return workflow;
  }

  async update(
    id: string,
    updateWorkflowDto: UpdateWorkflowDto,
  ): Promise<Workflow> {
    const workflow = await this.findOne(id);
    Object.assign(workflow, updateWorkflowDto);
    return await this.workflowRepository.save(workflow);
  }

  async remove(id: string): Promise<void> {
    const workflow = await this.findOne(id);
    workflow.deletedAt = new Date();
    await this.workflowRepository.save(workflow);
  }

  async findByStatus(status: WorkflowStatus): Promise<Workflow[]> {
    return await this.workflowRepository.find({
      where: { status },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async publish(id: string): Promise<Workflow> {
    const workflow = await this.workflowRepository.findOne({
      where: { id },
    });

    if (!workflow) {
      throw new NotFoundException(`Workflow with ID "${id}" not found`);
    }

    const currentVersion = await this.workflowVersionRepository.findOne({
      where: {
        workflowId: id,
        versionNumber: workflow.currentVersion,
      },
    });

    if (!currentVersion) {
      throw new NotFoundException(`当前版本不存在`);
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const currentPublishedVersion = await queryRunner.manager.findOne(
        WorkflowVersion,
        {
          where: { workflowId: id, status: WorkflowVersionStatus.PUBLISHED },
        },
      );

      if (currentPublishedVersion) {
        currentPublishedVersion.status = WorkflowVersionStatus.HISTORY;
        await queryRunner.manager.save(currentPublishedVersion);
      }

      currentVersion.status = WorkflowVersionStatus.PUBLISHED;
      await queryRunner.manager.save(currentVersion);

      workflow.status = WorkflowStatus.PUBLISHED;
      workflow.currentVersionStatus = CurrentVersionStatus.PUBLISHED;
      workflow.latestPublishedVersion = workflow.currentVersion;
      workflow.latestPublishedAt = new Date();
      await queryRunner.manager.save(workflow);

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
