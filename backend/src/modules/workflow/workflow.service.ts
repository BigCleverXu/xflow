import { Injectable, NotFoundException, Inject, forwardRef } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository, Like, DataSource } from 'typeorm'
import { Workflow, WorkflowStatus } from './entities/workflow.entity'
import { WorkflowVersion } from '../workflow-version/entities/workflow-version.entity'
import { WorkflowSnapshot } from '../workflow-snapshot/entities/workflow-snapshot.entity'
import { CreateWorkflowDto } from './dto/create-workflow.dto'
import { UpdateWorkflowDto } from './dto/update-workflow.dto'

export interface QueryWorkflowDto {
  page?: number
  limit?: number
  status?: WorkflowStatus
  creatorId?: string
  name?: string
}

export interface PaginatedResult<T> {
  items: T[]
  total: number
  page: number
  limit: number
  totalPages: number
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
    private readonly dataSource: DataSource
  ) {}

  async create(createWorkflowDto: CreateWorkflowDto): Promise<Workflow> {
    const workflow = this.workflowRepository.create({
      ...createWorkflowDto,
      status: WorkflowStatus.DRAFT,
      currentVersion: 1
    })
    return await this.workflowRepository.save(workflow)
  }

  async findAll(query: QueryWorkflowDto): Promise<PaginatedResult<Workflow>> {
    const { page = 1, limit = 10, status, creatorId, name } = query
    const skip = (page - 1) * limit

    const whereCondition: any = {}
    if (status) {
      whereCondition.status = status
    }
    if (creatorId) {
      whereCondition.creatorId = creatorId
    }
    if (name) {
      whereCondition.name = Like(`%${name}%`)
    }

    const [items, total] = await this.workflowRepository.findAndCount({
      where: whereCondition,
      skip,
      take: limit,
      order: {
        createdAt: 'DESC'
      }
    })

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  }

  async findOne(id: string): Promise<Workflow> {
    const workflow = await this.workflowRepository.findOne({
      where: { id }
    })
    if (!workflow) {
      throw new NotFoundException(`Workflow with ID "${id}" not found`)
    }
    return workflow
  }

  async update(id: string, updateWorkflowDto: UpdateWorkflowDto): Promise<Workflow> {
    const workflow = await this.findOne(id)
    Object.assign(workflow, updateWorkflowDto)
    return await this.workflowRepository.save(workflow)
  }

  async remove(id: string): Promise<void> {
    const workflow = await this.findOne(id)
    workflow.deletedAt = new Date()
    await this.workflowRepository.save(workflow)
  }

  async findByStatus(status: WorkflowStatus): Promise<Workflow[]> {
    return await this.workflowRepository.find({
      where: { status },
      order: {
        createdAt: 'DESC'
      }
    })
  }

  async publish(id: string, userId: string, userName: string): Promise<Workflow> {
    const workflow = await this.findOne(id)

    const queryRunner = this.dataSource.createQueryRunner()
    await queryRunner.connect()
    await queryRunner.startTransaction()

    try {
      const latestVersion = await queryRunner.manager.findOne(WorkflowVersion, {
        where: { workflowId: id },
        order: { versionNumber: 'DESC' }
      })

      const newVersionNumber = latestVersion ? latestVersion.versionNumber + 1 : 1

      const newVersion = queryRunner.manager.create(WorkflowVersion, {
        workflowId: id,
        versionNumber: newVersionNumber,
        description: `版本 ${newVersionNumber}`,
        creatorId: userId,
        creatorName: userName
      })

      const savedVersion = await queryRunner.manager.save(newVersion)

      const draftSnapshot = await queryRunner.manager.findOne(WorkflowSnapshot, {
        where: { workflowId: id, versionId: null as any }
      })

      if (draftSnapshot) {
        const versionSnapshot = queryRunner.manager.create(WorkflowSnapshot, {
          versionId: savedVersion.id,
          workflowId: id,
          definition: draftSnapshot.definition
        })
        await queryRunner.manager.save(versionSnapshot)
      }

      workflow.status = WorkflowStatus.PUBLISHED
      workflow.currentVersion = newVersionNumber
      await queryRunner.manager.save(workflow)

      await queryRunner.commitTransaction()
      return workflow
    } catch (error) {
      await queryRunner.rollbackTransaction()
      throw error
    } finally {
      await queryRunner.release()
    }
  }

}
