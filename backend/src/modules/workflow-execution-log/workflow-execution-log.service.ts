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
import {
  toTimestamp17,
  fromTimestamp17,
} from '../../common/utils/timestamp.util';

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
    let executionTime = createDto.executionTime;
    if (executionTime !== undefined) {
      if (executionTime < 0) {
        console.warn(
          `Invalid executionTime: ${executionTime} for execution ${executionId}, setting to null`,
        );
        executionTime = undefined;
      } else if (executionTime === 0) {
        console.warn(
          `Execution time is 0 for execution ${executionId}, setting minimum value 1`,
        );
        executionTime = 1;
      }
    }

    const log = this.logRepository.create({
      ...createDto,
      executionId,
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
    items: WorkflowExecutionLog[];
    total: number;
    page: number;
    limit: number;
  }> {
    const { page = 1, limit = 10, logLevel } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.logRepository
      .createQueryBuilder('log')
      .where('log.executionId = :executionId', { executionId })
      .orderBy('log.logTime', 'DESC')
      .addOrderBy('log.id', 'DESC');

    if (logLevel) {
      queryBuilder.andWhere('log.logLevel = :logLevel', { logLevel });
    }

    const [items, total] = await queryBuilder
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      items,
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
      search?: string;
    },
  ): Promise<{
    items: WorkflowExecutionLog[];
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
      search,
    } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.logRepository
      .createQueryBuilder('log')
      .where('log.instanceId = :instanceId', { instanceId })
      .orderBy('log.logTime', 'DESC')
      .addOrderBy('log.id', 'DESC');

    if (logLevel) {
      queryBuilder.andWhere('log.logLevel = :logLevel', { logLevel });
    }

    if (category) {
      queryBuilder.andWhere('log.category = :category', { category });
    }

    if (startTime) {
      const startDate =
        startTime.length === 17
          ? fromTimestamp17(startTime)
          : new Date(startTime);
      queryBuilder.andWhere('log.logTime >= :startTime', {
        startTime: toTimestamp17(startDate),
      });
    }

    if (endTime) {
      const endDate =
        endTime.length === 17 ? fromTimestamp17(endTime) : new Date(endTime);
      queryBuilder.andWhere('log.logTime <= :endTime', {
        endTime: toTimestamp17(endDate),
      });
    }

    if (search) {
      queryBuilder.andWhere(
        '(log.message LIKE :search OR log.source LIKE :search)',
        { search: `%${search}%` },
      );
    }

    const [items, total] = await queryBuilder
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      items,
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

  async findByTraceId(
    traceId: string,
    query?: PaginationDto & {
      logLevel?: LogLevel;
      category?: LogCategory;
    },
  ): Promise<{
    items: WorkflowExecutionLog[];
    total: number;
    page: number;
    limit: number;
  }> {
    const { page = 1, limit = 10, logLevel, category } = query || {};
    const skip = (page - 1) * limit;

    const queryBuilder = this.logRepository
      .createQueryBuilder('log')
      .where('log.traceId = :traceId', { traceId })
      .orderBy('log.logTime', 'DESC')
      .addOrderBy('log.id', 'DESC');

    if (logLevel) {
      queryBuilder.andWhere('log.logLevel = :logLevel', { logLevel });
    }

    if (category) {
      queryBuilder.andWhere('log.category = :category', { category });
    }

    const [items, total] = await queryBuilder
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      items,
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
