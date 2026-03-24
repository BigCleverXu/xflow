import { Injectable, Logger } from '@nestjs/common';
import {
  WorkflowExecutionLog,
  LogLevel,
  LogCategory,
} from './entities/workflow-execution-log.entity';
import { CreateWorkflowExecutionLogDto } from './dto/create-workflow-execution-log.dto';
import { PaginationDto } from '@/common/dto/pagination.dto';
import { toTimestamp17, fromTimestamp17 } from '@/common/utils/timestamp.util';
import { PrismaService } from '@/prisma/prisma.service';
import { PaginationService } from '@/common/services/pagination.service';
import { PaginatedResult } from '@/common/interfaces/pagination.interface';

@Injectable()
export class WorkflowExecutionLogService {
  private readonly logger = new Logger(WorkflowExecutionLogService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly paginationService: PaginationService,
  ) {}

  async create(
    executionId: string,
    createDto: CreateWorkflowExecutionLogDto,
  ): Promise<WorkflowExecutionLog> {
    let executionTime = createDto.executionTime;
    if (executionTime !== undefined) {
      if (executionTime < 0) {
        this.logger.warn(
          `Invalid executionTime: ${executionTime} for execution ${executionId}, setting to null`,
        );
        executionTime = undefined;
      } else if (executionTime === 0) {
        this.logger.warn(
          `Execution time is 0 for execution ${executionId}, setting minimum value 1`,
        );
        executionTime = 1;
      }
    }

    return this.prisma.workflowExecutionLog.create({
      data: {
        ...createDto,
        executionId,
        executionTime,
        logTime: createDto.logTime || toTimestamp17(new Date()),
        category: createDto.category || LogCategory.EXECUTION,
        source: createDto.source || 'system',
        tags: createDto.tags || [],
      },
    }) as unknown as Promise<WorkflowExecutionLog>;
  }

  async createBatch(
    executionId: string,
    logs: CreateWorkflowExecutionLogDto[],
    instanceId?: string,
  ): Promise<WorkflowExecutionLog[]> {
    const logEntities = logs.map((log) => ({
      ...log,
      executionId,
      instanceId: instanceId || log.instanceId,
      logTime: log.logTime || toTimestamp17(new Date()),
      category: log.category || LogCategory.EXECUTION,
    }));

    if (logEntities.length === 0) {
      return [];
    }

    await this.prisma.workflowExecutionLog.createMany({
      data: logEntities,
    });

    const createdLogs = await this.prisma.workflowExecutionLog.findMany({
      where: {
        executionId,
      },
      orderBy: {
        logTime: 'desc',
      },
      take: logEntities.length,
    });

    return createdLogs as WorkflowExecutionLog[];
  }

  async findByExecution(
    executionId: string,
    query: PaginationDto & { logLevel?: LogLevel },
  ): Promise<PaginatedResult<WorkflowExecutionLog>> {
    const where: any = {
      executionId,
    };

    if (query.logLevel) {
      where.logLevel = query.logLevel;
    }

    return this.paginationService.paginate<WorkflowExecutionLog>(
      this.prisma.workflowExecutionLog,
      {
        page: query.page,
        limit: query.limit,
        where,
        orderBy: [{ logTime: 'desc' }, { id: 'desc' }],
      },
    );
  }

  async findAllByExecution(
    executionId: string,
    logLevel?: LogLevel,
  ): Promise<{ items: WorkflowExecutionLog[] }> {
    const where: any = {
      executionId,
    };

    if (logLevel) {
      where.logLevel = logLevel;
    }

    const items = await this.prisma.workflowExecutionLog.findMany({
      where,
      orderBy: [{ logTime: 'desc' }, { id: 'desc' }],
    });

    return { items: items as WorkflowExecutionLog[] };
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
  ): Promise<PaginatedResult<WorkflowExecutionLog>> {
    const where: any = {
      instanceId,
    };

    if (query.logLevel) {
      where.logLevel = query.logLevel;
    }

    if (query.category) {
      where.category = query.category;
    }

    if (query.startTime) {
      const startDate =
        query.startTime.length === 17
          ? fromTimestamp17(query.startTime)
          : new Date(query.startTime);
      where.logTime = { ...where.logTime, gte: toTimestamp17(startDate) };
    }

    if (query.endTime) {
      const endDate =
        query.endTime.length === 17
          ? fromTimestamp17(query.endTime)
          : new Date(query.endTime);
      where.logTime = { ...where.logTime, lte: toTimestamp17(endDate) };
    }

    if (query.search) {
      where.OR = [
        { message: { contains: query.search } },
        { source: { contains: query.search } },
      ];
    }

    return this.paginationService.paginate<WorkflowExecutionLog>(
      this.prisma.workflowExecutionLog,
      {
        page: query.page,
        limit: query.limit,
        where,
        orderBy: [{ logTime: 'desc' }, { id: 'desc' }],
      },
    );
  }
}
