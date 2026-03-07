import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  WorkflowExecution,
  ExecutionStatus,
} from './entities/workflow-execution.entity';
import { CreateWorkflowExecutionDto } from './dto/create-workflow-execution.dto';
import { Workflow } from '../workflow/entities/workflow.entity';

export interface QueryWorkflowExecutionDto {
  page?: number;
  limit?: number;
  workflowId?: string;
  status?: ExecutionStatus;
}

@Injectable()
export class WorkflowExecutionService {
  constructor(
    @InjectRepository(WorkflowExecution)
    private readonly executionRepository: Repository<WorkflowExecution>,
    @InjectRepository(Workflow)
    private readonly workflowRepository: Repository<Workflow>,
  ) {}

  async create(
    workflowId: string,
    createDto: CreateWorkflowExecutionDto,
  ): Promise<WorkflowExecution> {
    const workflow = await this.workflowRepository.findOne({
      where: { id: workflowId },
    });
    if (!workflow) {
      throw new NotFoundException(`Workflow with id ${workflowId} not found`);
    }

    const execution = this.executionRepository.create({
      ...createDto,
      workflowId,
      status: ExecutionStatus.PENDING,
    });
    return await this.executionRepository.save(execution);
  }

  async findAll(query: QueryWorkflowExecutionDto): Promise<{
    data: WorkflowExecution[];
    total: number;
    page: number;
    limit: number;
  }> {
    const { page = 1, limit = 10, workflowId, status } = query;
    const skip = (page - 1) * limit;

    const queryBuilder =
      this.executionRepository.createQueryBuilder('execution');

    if (workflowId) {
      queryBuilder.andWhere('execution.workflowId = :workflowId', {
        workflowId,
      });
    }

    if (status) {
      queryBuilder.andWhere('execution.status = :status', { status });
    }

    queryBuilder.orderBy('execution.createdAt', 'DESC').skip(skip).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return { data, total, page, limit };
  }

  async findOne(id: string): Promise<WorkflowExecution> {
    const execution = await this.executionRepository.findOne({
      where: { id },
      relations: ['workflow'],
    });
    if (!execution) {
      throw new NotFoundException(`WorkflowExecution with id ${id} not found`);
    }
    return execution;
  }

  async findByWorkflow(
    workflowId: string,
    query: QueryWorkflowExecutionDto,
  ): Promise<{
    data: WorkflowExecution[];
    total: number;
    page: number;
    limit: number;
  }> {
    const workflow = await this.workflowRepository.findOne({
      where: { id: workflowId },
    });
    if (!workflow) {
      throw new NotFoundException(`Workflow with id ${workflowId} not found`);
    }

    const { page = 1, limit = 10, status } = query;
    const skip = (page - 1) * limit;

    const queryBuilder =
      this.executionRepository.createQueryBuilder('execution');
    queryBuilder.andWhere('execution.workflowId = :workflowId', { workflowId });

    if (status) {
      queryBuilder.andWhere('execution.status = :status', { status });
    }

    queryBuilder
      .orderBy('execution.startTime', 'DESC')
      .addOrderBy('execution.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return { data, total, page, limit };
  }

  async updateStatus(
    id: string,
    status: ExecutionStatus,
    resultSummary?: string,
    errorMessage?: string,
  ): Promise<WorkflowExecution> {
    const execution = await this.findOne(id);

    execution.status = status;
    if (resultSummary !== undefined) {
      execution.resultSummary = resultSummary;
    }
    if (errorMessage !== undefined) {
      execution.errorMessage = errorMessage;
    }

    return await this.executionRepository.save(execution);
  }

  async start(id: string): Promise<WorkflowExecution> {
    const execution = await this.findOne(id);

    if (execution.status !== ExecutionStatus.PENDING) {
      throw new Error(`Cannot start execution with status ${execution.status}`);
    }

    execution.status = ExecutionStatus.RUNNING;
    execution.startTime = new Date();

    return await this.executionRepository.save(execution);
  }

  async complete(
    id: string,
    resultSummary: string,
  ): Promise<WorkflowExecution> {
    const execution = await this.findOne(id);

    if (execution.status !== ExecutionStatus.RUNNING) {
      throw new Error(
        `Cannot complete execution with status ${execution.status}`,
      );
    }

    execution.status = ExecutionStatus.COMPLETED;
    execution.endTime = new Date();
    execution.resultSummary = resultSummary;

    return await this.executionRepository.save(execution);
  }

  async fail(id: string, errorMessage: string): Promise<WorkflowExecution> {
    const execution = await this.findOne(id);

    if (
      execution.status !== ExecutionStatus.RUNNING &&
      execution.status !== ExecutionStatus.PENDING
    ) {
      throw new Error(`Cannot fail execution with status ${execution.status}`);
    }

    execution.status = ExecutionStatus.FAILED;
    execution.endTime = new Date();
    execution.errorMessage = errorMessage;

    return await this.executionRepository.save(execution);
  }

  async cancel(id: string): Promise<WorkflowExecution> {
    const execution = await this.findOne(id);

    if (
      execution.status === ExecutionStatus.COMPLETED ||
      execution.status === ExecutionStatus.FAILED
    ) {
      throw new Error(
        `Cannot cancel execution with status ${execution.status}`,
      );
    }

    execution.status = ExecutionStatus.CANCELLED;
    execution.endTime = new Date();

    return await this.executionRepository.save(execution);
  }
}
