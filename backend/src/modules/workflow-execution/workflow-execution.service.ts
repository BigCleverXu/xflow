import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventEmitter2 } from '@nestjs/event-emitter';
import {
  WorkflowExecution,
  ExecutionStatus,
} from './entities/workflow-execution.entity';
import { CreateWorkflowExecutionDto } from './dto/create-workflow-execution.dto';
import { Workflow } from '../workflow/entities/workflow.entity';
import { ExecutionProgressDto } from './dto/execution-progress.dto';
import {
  QueryExecutionLogsDto,
  NodeExecutionStatus,
} from './dto/query-execution-logs.dto';
import {
  NodeExecutionLogDto,
  ExecutionLogsResponseDto,
} from './dto/node-execution-log.dto';
import {
  WorkflowExecutionLog,
  LogLevel,
} from '../workflow-execution-log/entities/workflow-execution-log.entity';
import {
  WorkflowExecutionEvent,
  ExecuteWorkflowEventData,
} from './events/workflow-execution.events';
import {
  WorkflowVersion,
  WorkflowVersionStatus,
} from '../workflow-version/entities/workflow-version.entity';
import { toTimestamp17 } from '../../common/utils/timestamp.util';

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
    @InjectRepository(WorkflowExecutionLog)
    private readonly logRepository: Repository<WorkflowExecutionLog>,
    @InjectRepository(WorkflowVersion)
    private readonly versionRepository: Repository<WorkflowVersion>,
    private readonly eventEmitter: EventEmitter2,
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

    const version = await this.versionRepository.findOne({
      where: { versionNumber: createDto.versionNumber },
    });

    if (!version) {
      throw new NotFoundException(
        `工作流 ${workflowId} 不存在版本号 ${createDto.versionNumber}`,
      );
    }

    if (version.workflowId !== workflowId) {
      throw new BadRequestException(
        `版本 ${createDto.versionNumber} 不属于工作流 ${workflowId}`,
      );
    }

    const skipPublishCheck = createDto.skipPublishCheck ?? false;

    const execution = this.executionRepository.create({
      ...createDto,
      workflowId,
      status: ExecutionStatus.PENDING,
      skipPublishCheck,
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

    if (!execution.skipPublishCheck) {
      const version = await this.versionRepository.findOne({
        where: {
          workflowId: execution.workflowId,
          versionNumber: execution.versionNumber,
        },
      });

      if (!version || version.status !== WorkflowVersionStatus.PUBLISHED) {
        throw new BadRequestException(
          `版本 ${execution.versionNumber} 未发布，无法执行`,
        );
      }
    }

    execution.status = ExecutionStatus.RUNNING;
    execution.startTime = toTimestamp17(new Date());

    const savedExecution = await this.executionRepository.save(execution);

    const eventData: ExecuteWorkflowEventData = {
      executionId: savedExecution.id,
      workflowId: savedExecution.workflowId,
      versionNumber: savedExecution.versionNumber,
      inputVariables: savedExecution.inputVariables,
      executorId: savedExecution.executorId,
      executorName: savedExecution.executorName,
    };

    this.eventEmitter.emit(WorkflowExecutionEvent.EXECUTE, eventData);

    return savedExecution;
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
    execution.endTime = toTimestamp17(new Date());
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
    execution.endTime = toTimestamp17(new Date());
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
    execution.endTime = toTimestamp17(new Date());

    return await this.executionRepository.save(execution);
  }

  async getProgress(id: string): Promise<ExecutionProgressDto> {
    const execution = await this.findOne(id);

    const percentage =
      execution.totalNodes > 0
        ? Math.round((execution.completedNodes / execution.totalNodes) * 100)
        : 0;

    return {
      executionId: execution.id,
      status: execution.status,
      currentNodeId: execution.currentNodeId,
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

    const { page = 1, limit = 10, status, nodeType } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.logRepository
      .createQueryBuilder('log')
      .where('log.executionId = :executionId', { executionId: execution.id });

    if (nodeType) {
      queryBuilder.andWhere('log.nodeType = :nodeType', { nodeType });
    }

    if (status) {
      const logLevel = this.mapStatusToLogLevel(status);
      queryBuilder.andWhere('log.logLevel = :logLevel', { logLevel });
    }

    queryBuilder.orderBy('log.logTime', 'DESC').skip(skip).take(limit);

    const [logs, total] = await queryBuilder.getManyAndCount();

    const data: NodeExecutionLogDto[] = logs.map((log) =>
      this.mapLogToDto(log),
    );

    return {
      data,
      total,
      page,
      limit,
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

  private mapLogToDto(log: WorkflowExecutionLog): NodeExecutionLogDto {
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
      errorMessage: log.logLevel === LogLevel.ERROR ? log.message : undefined,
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

  private mapLogLevelToStatus(logLevel: LogLevel): NodeExecutionStatus {
    switch (logLevel) {
      case LogLevel.ERROR:
      case LogLevel.FATAL:
        return NodeExecutionStatus.ERROR;
      default:
        return NodeExecutionStatus.COMPLETED;
    }
  }
}
