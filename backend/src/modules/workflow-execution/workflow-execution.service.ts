import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaService } from '@/prisma/prisma.service';
import { PaginationService } from '@/common/services/pagination.service';
import { ExecutionStatus } from '@/modules/workflow-execution/entities/workflow-execution.entity';
import { CreateWorkflowExecutionDto } from '@/modules/workflow-execution/dto/create-workflow-execution.dto';
import { ExecutionProgressDto } from '@/modules/workflow-execution/dto/execution-progress.dto';
import {
  QueryExecutionLogsDto,
  NodeExecutionStatus,
} from '@/modules/workflow-execution/dto/query-execution-logs.dto';
import {
  NodeExecutionLogDto,
  ExecutionLogsResponseDto,
} from '@/modules/workflow-execution/dto/node-execution-log.dto';
import { LogLevel } from '@/modules/workflow-execution-log/entities/workflow-execution-log.entity';
import {
  WorkflowExecutionEvent,
  ExecuteWorkflowEventData,
} from '@/modules/workflow-execution/events/workflow-execution.events';
import { toTimestamp17 } from '@/common/utils/timestamp.util';
import { Prisma } from '@prisma/client';

export interface QueryWorkflowExecutionDto {
  page?: number;
  limit?: number;
  workflowId?: string;
  status?: ExecutionStatus;
  startTime?: string;
  endTime?: string;
}

@Injectable()
export class WorkflowExecutionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2,
    private readonly paginationService: PaginationService,
  ) {}

  async create(
    workflowId: string,
    createDto: CreateWorkflowExecutionDto,
  ): Promise<any> {
    const workflow = await this.prisma.findUniqueWithSoftDelete('workflow', {
      where: { id: workflowId },
    });
    if (!workflow) {
      throw new NotFoundException(`Workflow with id ${workflowId} not found`);
    }

    const version = await this.prisma.workflowVersion.findFirst({
      where: { workflowId, versionNumber: createDto.versionNumber },
    });

    if (!version) {
      throw new NotFoundException(
        `工作流 ${workflowId} 不存在版本号 ${createDto.versionNumber}`,
      );
    }

    const skipPublishCheck = createDto.skipPublishCheck ?? false;

    const execution = await this.prisma.workflowExecution.create({
      data: {
        workflowId,
        versionNumber: createDto.versionNumber,
        status: 'pending',
        executorId: createDto.executorId,
        executorName: createDto.executorName,
        inputVariables: createDto.inputVariables,
        skipPublishCheck,
        completedNodes: 0,
        totalNodes: 0,
      },
    });
    return execution;
  }

  async findAll(query: QueryWorkflowExecutionDto): Promise<{
    items: any[];
    total: number;
    page: number;
    limit: number;
  }> {
    const where: Prisma.WorkflowExecutionWhereInput = {};
    if (query.workflowId) {
      where.workflowId = query.workflowId;
    }
    if (query.status) {
      where.status = query.status as any;
    }
    if (query.startTime) {
      where.startTime = { gte: query.startTime };
    }
    if (query.endTime) {
      where.endTime = { lte: query.endTime };
    }

    const result = await this.paginationService.paginate(
      this.prisma.workflowExecution,
      {
        page: query.page,
        limit: query.limit,
        where,
        orderBy: { createdAt: 'desc' },
      },
    );

    return {
      items: result.items,
      total: result.total,
      page: result.page,
      limit: result.limit,
    };
  }

  async findOne(id: string): Promise<any> {
    const execution = await this.prisma.workflowExecution.findUnique({
      where: { id },
      include: { workflow: true },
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
    items: any[];
    total: number;
    page: number;
    limit: number;
  }> {
    const workflow = await this.prisma.findUniqueWithSoftDelete('workflow', {
      where: { id: workflowId },
    });
    if (!workflow) {
      throw new NotFoundException(`Workflow with id ${workflowId} not found`);
    }

    const where: Prisma.WorkflowExecutionWhereInput = { workflowId };
    if (query.status) {
      where.status = query.status as any;
    }
    if (query.startTime) {
      where.startTime = { gte: query.startTime };
    }
    if (query.endTime) {
      where.endTime = { lte: query.endTime };
    }

    const result = await this.paginationService.paginate(
      this.prisma.workflowExecution,
      {
        page: query.page,
        limit: query.limit,
        where,
        orderBy: [{ startTime: 'desc' }, { createdAt: 'desc' }],
      },
    );

    return {
      items: result.items,
      total: result.total,
      page: result.page,
      limit: result.limit,
    };
  }

  async updateStatus(
    id: string,
    status: ExecutionStatus,
    resultSummary?: string,
    errorMessage?: string,
  ): Promise<any> {
    await this.findOne(id);

    const updateData: Prisma.WorkflowExecutionUpdateInput = {
      status: status as any,
    };
    if (resultSummary !== undefined) {
      updateData.resultSummary = resultSummary;
    }
    if (errorMessage !== undefined) {
      updateData.errorMessage = errorMessage;
    }

    return await this.prisma.workflowExecution.update({
      where: { id },
      data: updateData,
    });
  }

  async start(id: string): Promise<any> {
    const execution = await this.findOne(id);

    if (execution.status !== 'pending') {
      throw new Error(`Cannot start execution with status ${execution.status}`);
    }

    if (!execution.skipPublishCheck) {
      const version = await this.prisma.workflowVersion.findFirst({
        where: {
          workflowId: execution.workflowId,
          versionNumber: execution.versionNumber,
        },
      });

      if (!version || version.status !== 'published') {
        throw new BadRequestException(
          `版本 ${execution.versionNumber} 未发布，无法执行`,
        );
      }
    }

    const savedExecution = await this.prisma.workflowExecution.update({
      where: { id },
      data: {
        status: 'running',
        startTime: toTimestamp17(new Date()),
      },
    });

    const eventData: ExecuteWorkflowEventData = {
      executionId: savedExecution.id,
      workflowId: savedExecution.workflowId,
      versionNumber: savedExecution.versionNumber,
      inputVariables: savedExecution.inputVariables as Record<string, any>,
      executorId: savedExecution.executorId,
      executorName: savedExecution.executorName,
    };

    this.eventEmitter.emit(WorkflowExecutionEvent.EXECUTE, eventData);

    return savedExecution;
  }

  async complete(id: string, resultSummary: string): Promise<any> {
    const execution = await this.findOne(id);

    if (execution.status !== 'running') {
      throw new Error(
        `Cannot complete execution with status ${execution.status}`,
      );
    }

    return await this.prisma.workflowExecution.update({
      where: { id },
      data: {
        status: 'completed',
        endTime: toTimestamp17(new Date()),
        resultSummary,
      },
    });
  }

  async fail(id: string, errorMessage: string): Promise<any> {
    const execution = await this.findOne(id);

    if (execution.status !== 'running' && execution.status !== 'pending') {
      throw new Error(`Cannot fail execution with status ${execution.status}`);
    }

    return await this.prisma.workflowExecution.update({
      where: { id },
      data: {
        status: 'failed',
        endTime: toTimestamp17(new Date()),
        errorMessage,
      },
    });
  }

  async cancel(id: string): Promise<any> {
    const execution = await this.findOne(id);

    if (
      execution.status === 'completed' ||
      execution.status === 'failed' ||
      execution.status === 'cancelled'
    ) {
      throw new Error(
        `Cannot cancel execution with status ${execution.status}`,
      );
    }

    return await this.prisma.workflowExecution.update({
      where: { id },
      data: {
        status: 'cancelled',
        endTime: toTimestamp17(new Date()),
      },
    });
  }

  async getProgress(id: string): Promise<ExecutionProgressDto> {
    const execution = await this.findOne(id);

    const percentage =
      execution.totalNodes > 0
        ? Math.round((execution.completedNodes / execution.totalNodes) * 100)
        : 0;

    return {
      executionId: execution.id,
      status: execution.status as ExecutionStatus,
      currentNodeId: execution.currentNodeId,
      previousNodeId: execution.previousNodeId,
      currentNodeText: execution.currentNodeText,
      completedNodes: execution.completedNodes,
      totalNodes: execution.totalNodes,
      percentage,
      startTime: execution.startTime,
      endTime: execution.endTime,
      errorMessage: execution.errorMessage,
    };
  }

  async getLogs(
    id: string,
    query: QueryExecutionLogsDto,
  ): Promise<ExecutionLogsResponseDto> {
    const execution = await this.findOne(id);

    const where: Prisma.WorkflowExecutionLogWhereInput = {
      executionId: execution.id,
    };

    if (query.nodeType) {
      where.nodeType = query.nodeType;
    }

    if (query.status) {
      const logLevel = this.mapStatusToLogLevel(query.status);
      where.logLevel = logLevel as any;
    }

    const result = await this.paginationService.paginate(
      this.prisma.workflowExecutionLog,
      {
        page: query.page,
        limit: query.limit,
        where,
        orderBy: { logTime: 'desc' },
      },
    );

    const items: NodeExecutionLogDto[] = result.items.map((log) =>
      this.mapLogToDto(log),
    );

    return {
      items,
      total: result.total,
      page: result.page,
      limit: result.limit,
    };
  }

  private mapStatusToLogLevel(status: NodeExecutionStatus): LogLevel {
    switch (status) {
      case NodeExecutionStatus.STARTED:
        return LogLevel.INFO;
      case NodeExecutionStatus.COMPLETED:
        return LogLevel.INFO;
      case NodeExecutionStatus.ERROR:
        return LogLevel.ERROR;
      default:
        return LogLevel.INFO;
    }
  }

  private mapLogToDto(log: any): NodeExecutionLogDto {
    const metadata = log.metadata || {};
    const startTime = log.logTime;
    const endTime = metadata.endTime ? String(metadata.endTime) : undefined;
    const duration =
      endTime && startTime
        ? this.calculateDurationFromTimestamps(startTime, endTime)
        : undefined;

    return {
      id: log.id,
      executionId: log.executionId,
      nodeId: log.nodeId || '',
      nodeType: log.nodeType || '',
      nodeText: metadata.nodeText,
      status: this.mapLogLevelToStatus(log.logLevel),
      startTime,
      endTime,
      inputData: metadata.inputData,
      outputData: metadata.outputData,
      errorMessage: log.logLevel === 'ERROR' ? log.message : undefined,
      duration,
    };
  }

  private calculateDurationFromTimestamps(start: string, end: string): number {
    const startDate = this.parseTimestamp17(start);
    const endDate = this.parseTimestamp17(end);
    return endDate.getTime() - startDate.getTime();
  }

  private parseTimestamp17(timestamp: string): Date {
    const year = parseInt(timestamp.substring(0, 4), 10);
    const month = parseInt(timestamp.substring(4, 6), 10) - 1;
    const day = parseInt(timestamp.substring(6, 8), 10);
    const hour = parseInt(timestamp.substring(8, 10), 10);
    const minute = parseInt(timestamp.substring(10, 12), 10);
    const second = parseInt(timestamp.substring(12, 14), 10);
    const ms = parseInt(timestamp.substring(14, 17), 10);
    return new Date(year, month, day, hour, minute, second, ms);
  }

  private mapLogLevelToStatus(logLevel: string): NodeExecutionStatus {
    switch (logLevel) {
      case 'ERROR':
      case 'FATAL':
        return NodeExecutionStatus.ERROR;
      default:
        return NodeExecutionStatus.COMPLETED;
    }
  }
}
