import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  WorkflowExecutionLog,
  LogLevel,
} from './entities/workflow-execution-log.entity';
import { CreateWorkflowExecutionLogDto } from './dto/create-workflow-execution-log.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class WorkflowExecutionLogService {
  constructor(
    @InjectRepository(WorkflowExecutionLog)
    private readonly logRepository: Repository<WorkflowExecutionLog>,
  ) {}

  async create(
    executionId: string,
    createDto: CreateWorkflowExecutionLogDto,
  ): Promise<WorkflowExecutionLog> {
    const log = this.logRepository.create({
      ...createDto,
      executionId,
      logTime: new Date(),
    });
    return this.logRepository.save(log);
  }

  async createBatch(
    executionId: string,
    logs: CreateWorkflowExecutionLogDto[],
  ): Promise<WorkflowExecutionLog[]> {
    const logEntities = logs.map((log) =>
      this.logRepository.create({
        ...log,
        executionId,
        logTime: new Date(),
      }),
    );
    return this.logRepository.save(logEntities);
  }

  async findByExecution(
    executionId: string,
    query: PaginationDto & { logLevel?: LogLevel },
  ): Promise<{
    data: WorkflowExecutionLog[];
    total: number;
    page: number;
    limit: number;
  }> {
    const { page = 1, limit = 10, logLevel } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.logRepository
      .createQueryBuilder('log')
      .where('log.executionId = :executionId', { executionId })
      .orderBy('log.logTime', 'DESC');

    if (logLevel) {
      queryBuilder.andWhere('log.logLevel = :logLevel', { logLevel });
    }

    const [data, total] = await queryBuilder
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
    };
  }

  async findOne(id: string): Promise<WorkflowExecutionLog> {
    const log = await this.logRepository.findOne({ where: { id } });
    if (!log) {
      throw new NotFoundException(
        `WorkflowExecutionLog with id "${id}" not found`,
      );
    }
    return log;
  }

  async findByLevel(
    executionId: string,
    level: LogLevel,
  ): Promise<WorkflowExecutionLog[]> {
    return this.logRepository.find({
      where: { executionId, logLevel: level },
      order: { logTime: 'DESC' },
    });
  }

  async findByNode(
    executionId: string,
    nodeId: string,
  ): Promise<WorkflowExecutionLog[]> {
    return this.logRepository.find({
      where: { executionId, nodeId },
      order: { logTime: 'DESC' },
    });
  }

  async removeByExecution(executionId: string): Promise<{ deleted: number }> {
    const result = await this.logRepository.delete({ executionId });
    return { deleted: result.affected || 0 };
  }
}
