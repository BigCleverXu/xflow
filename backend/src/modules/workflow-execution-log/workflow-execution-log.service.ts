import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  WorkflowExecutionLog,
  LogLevel,
  LogCategory,
} from './entities/workflow-execution-log.entity';
import { CreateWorkflowExecutionLogDto } from './dto/create-workflow-execution-log.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { toTimestamp17 } from '../../common/utils/timestamp.util';

@Injectable()
export class WorkflowExecutionLogService {
  private sequenceCache: Map<string, number> = new Map();

  constructor(
    @InjectRepository(WorkflowExecutionLog)
    private readonly logRepository: Repository<WorkflowExecutionLog>,
  ) {}

  private getNextSequence(executionId: string): number {
    const current = this.sequenceCache.get(executionId) || 0;
    const next = current + 1;
    this.sequenceCache.set(executionId, next);
    return next;
  }

  getSequence(executionId: string): number {
    return this.getNextSequence(executionId);
  }

  resetSequence(executionId: string): void {
    this.sequenceCache.delete(executionId);
  }

  async create(
    executionId: string,
    createDto: CreateWorkflowExecutionLogDto,
  ): Promise<WorkflowExecutionLog> {
    const sequence = createDto.sequence ?? this.getNextSequence(executionId);

    let executionTime = createDto.executionTime;
    if (executionTime !== undefined && executionTime < 0) {
      console.warn(
        `Invalid executionTime: ${executionTime} for execution ${executionId}, setting to null`,
      );
      executionTime = undefined;
    }

    const log = this.logRepository.create({
      ...createDto,
      executionId,
      sequence,
      executionTime,
      logTime: createDto.logTime || toTimestamp17(new Date()),
      category: createDto.category || LogCategory.EXECUTION,
      source: createDto.source || 'system',
      tags: createDto.tags || [],
    });
    return this.logRepository.save(log);
  }

  async createBatch(
    executionId: string,
    logs: CreateWorkflowExecutionLogDto[],
    instanceId?: string,
  ): Promise<WorkflowExecutionLog[]> {
    const logEntities = logs.map((log) =>
      this.logRepository.create({
        ...log,
        executionId,
        sequence: log.sequence ?? this.getNextSequence(executionId),
        instanceId: instanceId || log.instanceId,
        logTime: log.logTime || toTimestamp17(new Date()),
        category: log.category || LogCategory.EXECUTION,
      }),
    );

    if (logEntities.length === 0) {
      return [];
    }

    const savedLogs = await this.logRepository
      .createQueryBuilder()
      .insert()
      .into(WorkflowExecutionLog)
      .values(logEntities)
      .execute();

    return logEntities.map((entity, index) => ({
      ...entity,
      id: savedLogs.identifiers[index]?.id,
    })) as WorkflowExecutionLog[];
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
      .orderBy('log.sequence', 'ASC')
      .addOrderBy('log.logTime', 'ASC');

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

  async findByInstanceId(
    instanceId: string,
    query: PaginationDto & {
      logLevel?: LogLevel;
      category?: LogCategory;
      startTime?: string;
      endTime?: string;
    },
  ): Promise<{
    data: WorkflowExecutionLog[];
    total: number;
    page: number;
    limit: number;
  }> {
    const {
      page = 1,
      limit = 10,
      logLevel,
      category,
      startTime,
      endTime,
    } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.logRepository
      .createQueryBuilder('log')
      .where('log.instanceId = :instanceId', { instanceId })
      .orderBy('log.sequence', 'ASC')
      .addOrderBy('log.logTime', 'ASC');

    if (logLevel) {
      queryBuilder.andWhere('log.logLevel = :logLevel', { logLevel });
    }

    if (category) {
      queryBuilder.andWhere('log.category = :category', { category });
    }

    if (startTime) {
      queryBuilder.andWhere('log.logTime >= :startTime', {
        startTime: new Date(startTime),
      });
    }

    if (endTime) {
      queryBuilder.andWhere('log.logTime <= :endTime', {
        endTime: new Date(endTime),
      });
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

  async findByTraceId(
    traceId: string,
    query?: PaginationDto & {
      logLevel?: LogLevel;
      category?: LogCategory;
    },
  ): Promise<{
    data: WorkflowExecutionLog[];
    total: number;
    page: number;
    limit: number;
  }> {
    const { page = 1, limit = 10, logLevel, category } = query || {};
    const skip = (page - 1) * limit;

    const queryBuilder = this.logRepository
      .createQueryBuilder('log')
      .where('log.traceId = :traceId', { traceId })
      .orderBy('log.sequence', 'ASC')
      .addOrderBy('log.logTime', 'ASC');

    if (logLevel) {
      queryBuilder.andWhere('log.logLevel = :logLevel', { logLevel });
    }

    if (category) {
      queryBuilder.andWhere('log.category = :category', { category });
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

  async findByCategory(
    executionId: string,
    category: LogCategory,
  ): Promise<WorkflowExecutionLog[]> {
    return this.logRepository.find({
      where: { executionId, category },
      order: { logTime: 'DESC' },
    });
  }

  async findBySource(
    executionId: string,
    source: string,
  ): Promise<WorkflowExecutionLog[]> {
    return this.logRepository.find({
      where: { executionId, source },
      order: { logTime: 'DESC' },
    });
  }
}
