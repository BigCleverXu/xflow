import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, EntityManager } from 'typeorm';
import { WorkflowStatusHistory } from './entities/workflow-status-history.entity';
import { CreateWorkflowStatusHistoryDto } from './dto/create-workflow-status-history.dto';

@Injectable()
export class WorkflowStatusHistoryService {
  constructor(
    @InjectRepository(WorkflowStatusHistory)
    private readonly statusHistoryRepository: Repository<WorkflowStatusHistory>,
  ) {}

  async create(
    workflowId: string,
    createDto: CreateWorkflowStatusHistoryDto,
    entityManager?: EntityManager,
  ): Promise<WorkflowStatusHistory> {
    const statusHistory = entityManager
      ? entityManager.create(WorkflowStatusHistory, {
          ...createDto,
          workflowId,
        })
      : this.statusHistoryRepository.create({
          ...createDto,
          workflowId,
        });
    return entityManager
      ? entityManager.save(statusHistory)
      : this.statusHistoryRepository.save(statusHistory);
  }
}
