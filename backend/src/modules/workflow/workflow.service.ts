import {
  Injectable,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4 } from 'uuid';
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
import { ExecuteWorkflowDto } from './dto/execute-workflow.dto';
import {
  WorkflowExecution,
  ExecutionStatus,
} from '../workflow-execution/entities/workflow-execution.entity';
import {
  WorkflowNodeExecutionLog,
  NodeExecutionStatus,
} from '../workflow-execution/entities/workflow-node-execution-log.entity';
import {
  nodeRegistry,
  type NodeExecutor,
  type NodeExecutionContext,
  type NodeExecutionResult,
} from './executors';
import { WorkflowStatusHistoryService } from '../workflow-status-history/workflow-status-history.service';
import { WorkflowExecutionLogService } from '../workflow-execution-log/workflow-execution-log.service';
import { LogLevel } from '../workflow-execution-log/entities/workflow-execution-log.entity';
import {
  toTimestamp17,
  fromTimestamp17,
} from '../../common/utils/timestamp.util';
import './executors/nodes';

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

export interface VariableDefinition {
  id: string;
  name: string;
  type: string;
  required?: boolean;
  isFixedValue?: boolean;
  fixedValue?: any;
  sourceNodeId?: string;
  sourceFieldPath?: string;
  value?: any;
  children?: VariableDefinition[];
}

export interface ExecutionInfoResult {
  workflowId: string;
  executionUrl: string;
  inputVariables: VariableDefinition[];
  outputVariables: VariableDefinition[];
}

function generateInstanceId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = 'wf_';
  for (let i = 0; i < 16; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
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
    @InjectRepository(WorkflowExecution)
    private workflowExecutionRepository: Repository<WorkflowExecution>,
    @InjectRepository(WorkflowNodeExecutionLog)
    private nodeExecutionLogRepository: Repository<WorkflowNodeExecutionLog>,
    private readonly dataSource: DataSource,
    private readonly configService: ConfigService,
    private readonly statusHistoryService: WorkflowStatusHistoryService,
    private readonly executionLogService: WorkflowExecutionLogService,
  ) {}

  async create(createWorkflowDto: CreateWorkflowDto): Promise<Workflow> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const workflow = queryRunner.manager.create(Workflow, {
        ...createWorkflowDto,
        instanceId: generateInstanceId(),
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

  async findByInstanceId(instanceId: string): Promise<Workflow> {
    const workflow = await this.workflowRepository.findOne({
      where: { instanceId },
    });
    if (!workflow) {
      throw new NotFoundException(
        `Workflow with instanceId "${instanceId}" not found`,
      );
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

  async copy(
    id: string,
    creatorId: string,
    creatorName: string,
  ): Promise<Workflow> {
    const sourceWorkflow = await this.findOne(id);

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const newWorkflow = queryRunner.manager.create(Workflow, {
        name: `${sourceWorkflow.name} (副本)`,
        description: sourceWorkflow.description,
        instanceId: generateInstanceId(),
        status: WorkflowStatus.DRAFT,
        currentVersion: 1,
        currentVersionStatus: CurrentVersionStatus.DRAFT,
        creatorId,
        creatorName,
      });
      const savedWorkflow = await queryRunner.manager.save(newWorkflow);

      const sourceVersion = await queryRunner.manager.findOne(WorkflowVersion, {
        where: {
          workflowId: id,
          versionNumber: sourceWorkflow.currentVersion,
        },
      });

      if (!sourceVersion) {
        throw new NotFoundException('源工作流版本不存在');
      }

      const version = queryRunner.manager.create(WorkflowVersion, {
        workflowId: savedWorkflow.id,
        versionNumber: 1,
        description: '初始版本',
        creatorId,
        creatorName,
        status: WorkflowVersionStatus.DRAFT,
      });
      const savedVersion = await queryRunner.manager.save(version);

      const sourceSnapshot = await queryRunner.manager.findOne(
        WorkflowSnapshot,
        {
          where: { versionId: sourceVersion.id },
        },
      );

      if (!sourceSnapshot) {
        throw new NotFoundException('源工作流快照不存在');
      }

      const snapshot = queryRunner.manager.create(WorkflowSnapshot, {
        workflowId: savedWorkflow.id,
        versionId: savedVersion.id,
        definition: sourceSnapshot.definition,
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

  async findByStatus(status: WorkflowStatus): Promise<Workflow[]> {
    return await this.workflowRepository.find({
      where: { status },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async publish(id: string, versionNumber?: number): Promise<Workflow> {
    const workflow = await this.workflowRepository.findOne({
      where: { id },
    });

    if (!workflow) {
      throw new NotFoundException(`Workflow with ID "${id}" not found`);
    }

    const targetVersionNumber = versionNumber ?? workflow.currentVersion;

    const targetVersion = await this.workflowVersionRepository.findOne({
      where: {
        workflowId: id,
        versionNumber: targetVersionNumber,
      },
    });

    if (!targetVersion) {
      throw new NotFoundException(`版本 ${targetVersionNumber} 不存在`);
    }

    if (targetVersion.status === WorkflowVersionStatus.PUBLISHED) {
      throw new BadRequestException(
        `版本 ${targetVersionNumber} 已发布，无需重复发布`,
      );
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

      targetVersion.status = WorkflowVersionStatus.PUBLISHED;
      await queryRunner.manager.save(targetVersion);

      const previousStatus = workflow.status;
      workflow.status = WorkflowStatus.PUBLISHED;
      workflow.currentVersionStatus = CurrentVersionStatus.PUBLISHED;
      workflow.latestPublishedVersion = targetVersion.versionNumber;
      workflow.latestPublishedAt = new Date();
      await queryRunner.manager.save(workflow);

      await this.statusHistoryService.create(
        id,
        {
          fromStatus: previousStatus,
          toStatus: WorkflowStatus.PUBLISHED,
          changedById: targetVersion.creatorId,
          changedByName: targetVersion.creatorName,
          reason: `发布版本 ${targetVersion.versionNumber}`,
        } as any,
        queryRunner.manager,
      );

      await queryRunner.commitTransaction();
      return workflow;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async execute(
    id: string,
    executeWorkflowDto: ExecuteWorkflowDto,
    executorId: string = 'system',
    executorName: string = 'System',
  ): Promise<{
    executionId: string;
    status: ExecutionStatus;
    output: Record<string, any>;
    startTime: string;
    endTime: string;
  }> {
    const workflow = await this.workflowRepository.findOne({
      where: { id },
    });

    if (!workflow) {
      throw new NotFoundException(`工作流不存在: ${id}`);
    }

    if (!workflow.latestPublishedVersion) {
      throw new BadRequestException('工作流没有已发布的版本，无法执行');
    }

    const publishedVersion = await this.workflowVersionRepository.findOne({
      where: {
        workflowId: id,
        versionNumber: workflow.latestPublishedVersion,
        status: WorkflowVersionStatus.PUBLISHED,
      },
    });

    if (!publishedVersion) {
      throw new BadRequestException('已发布版本不存在');
    }

    const snapshot = await this.workflowSnapshotRepository.findOne({
      where: { versionId: publishedVersion.id },
    });

    if (!snapshot) {
      throw new BadRequestException('工作流快照不存在');
    }

    const execution = this.workflowExecutionRepository.create({
      workflowId: id,
      versionNumber: workflow.latestPublishedVersion,
      status: ExecutionStatus.PENDING,
      executorId,
      executorName,
      inputVariables: executeWorkflowDto.variables || {},
    });
    const savedExecution =
      await this.workflowExecutionRepository.save(execution);

    savedExecution.status = ExecutionStatus.RUNNING;
    savedExecution.startTime = toTimestamp17(new Date());
    await this.workflowExecutionRepository.save(savedExecution);

    const traceId = uuidv4();

    this.executionLogService.resetSequence(savedExecution.id);

    await this.executionLogService.create(savedExecution.id, {
      logLevel: LogLevel.INFO,
      message: '工作流开始执行',
      instanceId: workflow.instanceId,
      operatorId: executorId,
      source: 'workflow-engine',
      traceId,
      tags: ['workflow-start', 'execution'],
      metadata: {
        workflowId: id,
        versionNumber: workflow.latestPublishedVersion,
        inputVariables: executeWorkflowDto.variables,
        executorId,
        executorName,
      },
    });

    const logExecution = async (
      level: LogLevel,
      message: string,
      nodeId?: string,
      nodeType?: string,
      metadata?: Record<string, any>,
      options?: {
        executionTime?: number;
        source?: string;
        tags?: string[];
        logTime?: string;
      },
    ) => {
      try {
        await this.executionLogService.create(savedExecution.id, {
          logLevel: level,
          message,
          nodeId,
          nodeType,
          metadata,
          instanceId: workflow.instanceId,
          operatorId: executorId,
          source: options?.source || nodeType || 'workflow',
          traceId,
          executionTime: options?.executionTime,
          tags: options?.tags || ['workflow-execution'],
          logTime: options?.logTime,
        });
      } catch (err) {
        console.error('记录执行日志失败:', err);
      }
    };

    const logNodeExecution = async (
      nodeId: string,
      nodeType: string,
      nodeText: string,
      status: NodeExecutionStatus,
      startTime?: string,
      endTime?: string,
      inputData?: any,
      outputData?: any,
      errorMessage?: string,
    ) => {
      const log = this.nodeExecutionLogRepository.create({
        executionId: savedExecution.id,
        nodeId,
        nodeType,
        nodeText,
        status,
        startTime: startTime || toTimestamp17(new Date()),
        endTime,
        inputData,
        outputData,
        errorMessage,
        duration:
          endTime && startTime
            ? fromTimestamp17(endTime).getTime() -
              fromTimestamp17(startTime).getTime()
            : undefined,
      });
      await this.nodeExecutionLogRepository.save(log);

      const logLevel =
        status === NodeExecutionStatus.ERROR ? LogLevel.ERROR : LogLevel.INFO;
      const logMessage =
        status === NodeExecutionStatus.STARTED
          ? `节点 "${nodeText}" 开始执行`
          : status === NodeExecutionStatus.COMPLETED
            ? `节点 "${nodeText}" 执行完成`
            : `节点 "${nodeText}" 执行失败: ${errorMessage || '未知错误'}`;

      const executionTime =
        endTime && startTime
          ? fromTimestamp17(endTime).getTime() -
            fromTimestamp17(startTime).getTime()
          : undefined;

      await logExecution(
        logLevel,
        logMessage,
        nodeId,
        nodeType,
        {
          nodeText,
          status,
          startTime,
          endTime,
          duration: executionTime,
          inputData,
          outputData,
          errorMessage,
        },
        {
          executionTime,
          source: nodeType,
          tags: ['node-execution', nodeType],
          logTime: startTime,
        },
      );
    };

    const updateProgress = async (
      currentNodeId: string,
      nodeText: string,
      completed: number,
    ) => {
      savedExecution.currentNodeId = currentNodeId;
      savedExecution.currentNodeText = nodeText;
      savedExecution.completedNodes = completed;
      await this.workflowExecutionRepository.save(savedExecution);
    };

    let completedNodes = 0;
    const totalNodes = new Set<string>();

    try {
      const definition = snapshot.definition;
      const nodes = definition.nodes || [];
      const edges = definition.edges || [];

      const startNode = nodes.find((n: any) => n.type === 'start-node');
      const endNode = nodes.find((n: any) => n.type === 'end-node');

      if (!startNode) {
        throw new BadRequestException('工作流缺少开始节点');
      }

      if (!endNode) {
        throw new BadRequestException('工作流缺少结束节点');
      }

      const outputCache = new Map<string, any>();

      const inputVariables = startNode.properties?.inputVariables || [];
      const variables = executeWorkflowDto.variables || {};

      const missingRequired: string[] = [];
      for (const variable of inputVariables) {
        if (variable.required) {
          const varName = variable.name || variable.id;
          if (
            variables[varName] === undefined &&
            variable.value === undefined
          ) {
            missingRequired.push(varName);
          }
        }
      }

      if (missingRequired.length > 0) {
        throw new BadRequestException(
          `必填变量未提供: ${missingRequired.join(', ')}`,
        );
      }

      const startOutput: Record<string, any> = {};
      for (const variable of inputVariables) {
        const varName = variable.name || variable.id;
        if (variables[varName] !== undefined) {
          let value = variables[varName];
          if (variable.type === 'string') {
            value = String(value);
          } else if (variable.type === 'number') {
            value = Number(value);
          } else if (variable.type === 'boolean') {
            if (typeof value === 'string') {
              value = value === 'true';
            } else {
              value = Boolean(value);
            }
          }
          startOutput[varName] = value;
        } else if (variable.value !== undefined) {
          startOutput[varName] = variable.value;
        }
      }

      outputCache.set(startNode.id, startOutput);

      const nodeMap = new Map<string, any>();
      nodes.forEach((node: any) => {
        nodeMap.set(node.id, node);
        totalNodes.add(node.id);
      });

      savedExecution.totalNodes = totalNodes.size;
      await this.workflowExecutionRepository.save(savedExecution);

      const edgeMap = new Map<string, any[]>();
      edges.forEach((edge: any) => {
        if (!edgeMap.has(edge.sourceNodeId)) {
          edgeMap.set(edge.sourceNodeId, []);
        }
        edgeMap.get(edge.sourceNodeId)!.push(edge);
      });

      const nodeDependencies = new Map<string, string[]>();
      edges.forEach((edge: any) => {
        if (!nodeDependencies.has(edge.targetNodeId)) {
          nodeDependencies.set(edge.targetNodeId, []);
        }
        nodeDependencies.get(edge.targetNodeId)!.push(edge.sourceNodeId);
      });

      const processedNodes = new Set<string>();

      const checkDependencies = (nodeId: string): boolean => {
        const deps = nodeDependencies.get(nodeId) || [];
        return deps.every((depId) => processedNodes.has(depId));
      };

      const getNodeText = (node: any): string => {
        if (!node) return '';
        const text = node.text;
        return typeof text === 'string' ? text : text?.value || '';
      };

      const executeWithRetry = async (
        executor: NodeExecutor,
        context: NodeExecutionContext,
        retries: number,
        retryDelay: number,
      ): Promise<NodeExecutionResult> => {
        let lastError: string | undefined;
        let attempt = 0;

        while (attempt <= retries) {
          try {
            const result = await executor(context);
            if (result.success) {
              return result;
            }
            lastError = result.error;
            if (attempt < retries) {
              await new Promise((resolve) => setTimeout(resolve, retryDelay));
            }
          } catch (error) {
            lastError = error instanceof Error ? error.message : String(error);
            if (attempt < retries) {
              await new Promise((resolve) => setTimeout(resolve, retryDelay));
            }
          }
          attempt++;
        }

        return {
          success: false,
          outputData: undefined,
          error: lastError || '执行失败',
          logs: [{ level: 'error', message: lastError || '执行失败' }],
        };
      };

      const executeWithTimeout = async <T>(
        promise: Promise<T>,
        timeoutMs: number,
      ): Promise<T> => {
        return Promise.race([
          promise,
          new Promise<never>((_, reject) =>
            setTimeout(
              () => reject(new Error(`执行超时 (${timeoutMs}ms)`)),
              timeoutMs,
            ),
          ),
        ]);
      };

      const executeNode = async (nodeId: string): Promise<void> => {
        if (processedNodes.has(nodeId)) return;

        const node = nodeMap.get(nodeId);
        if (!node) return;

        if (!checkDependencies(nodeId)) return;

        processedNodes.add(nodeId);

        const nodeType = node.type;
        const nodeText = getNodeText(node);
        const properties = node.properties || {};

        await updateProgress(nodeId, nodeText, completedNodes);

        const nodeStartTime = toTimestamp17(new Date());
        await logNodeExecution(
          nodeId,
          nodeType,
          nodeText,
          NodeExecutionStatus.STARTED,
          nodeStartTime,
        );

        const prevEdges = edges.filter((e: any) => e.targetNodeId === nodeId);
        let inputData: any = {};

        if (nodeType === 'start-node') {
          inputData = outputCache.get(nodeId) || {};
        } else if (prevEdges.length > 0) {
          const sourceNode = nodeMap.get(prevEdges[0].sourceNodeId);
          if (sourceNode) {
            inputData = outputCache.get(sourceNode.id) || {};
          }
        }

        const executor = nodeRegistry.getExecutor(nodeType);

        if (!executor) {
          console.warn(`未找到节点类型 "${nodeType}" 的执行器，跳过执行`);
          outputCache.set(nodeId, inputData);
          const nodeEndTime = toTimestamp17(new Date());
          await logNodeExecution(
            nodeId,
            nodeType,
            nodeText,
            NodeExecutionStatus.COMPLETED,
            nodeStartTime,
            nodeEndTime,
            inputData,
            inputData,
          );
          completedNodes++;
          const nextEdges = edgeMap.get(nodeId) || [];
          for (const edge of nextEdges) {
            await executeNode(edge.targetNodeId);
          }
          return;
        }

        const context: NodeExecutionContext = {
          nodeId: node.id,
          nodeType: nodeType,
          nodeText: nodeText,
          properties: properties,
          inputData: inputData,
          outputCache: outputCache,
          logExecution: async (level, message, details, duration) => {
            const logLevelMap: Record<string, LogLevel> = {
              info: LogLevel.INFO,
              warning: LogLevel.WARN,
              error: LogLevel.ERROR,
              debug: LogLevel.DEBUG,
            };
            await logExecution(
              logLevelMap[level] || LogLevel.INFO,
              message,
              nodeId,
              nodeType,
              {
                ...details,
                nodeText,
                duration,
              },
              {
                logTime: nodeStartTime,
                executionTime: duration,
              },
            );
          },
        };

        const retries = properties.retries || 0;
        const retryDelay = properties.retryDelay || 1000;

        let timeout = properties.timeout || 30000;
        if (nodeType === 'delay-node') {
          const delayValue = properties.timeout ?? 1000;
          const units = properties.units || 'milliseconds';
          let delayMs = delayValue;
          if (units === 'seconds') delayMs = delayValue * 1000;
          if (units === 'minutes') delayMs = delayValue * 60000;
          timeout = delayMs + 5000;
        }

        let executionResult: NodeExecutionResult;

        try {
          executionResult = await executeWithTimeout(
            executeWithRetry(executor, context, retries, retryDelay),
            timeout,
          );
        } catch (error) {
          executionResult = {
            success: false,
            outputData: undefined,
            error: error instanceof Error ? error.message : String(error),
            logs: [
              {
                level: 'error',
                message: error instanceof Error ? error.message : String(error),
              },
            ],
          };
        }

        if (!executionResult.success) {
          const nodeEndTime = toTimestamp17(new Date());
          await logNodeExecution(
            nodeId,
            nodeType,
            nodeText,
            NodeExecutionStatus.ERROR,
            nodeStartTime,
            nodeEndTime,
            inputData,
            undefined,
            executionResult.error,
          );
          throw new BadRequestException(
            `节点 "${nodeText}" 执行失败: ${executionResult.error || '未知错误'}`,
          );
        }

        outputCache.set(nodeId, executionResult.outputData);

        const nodeEndTime = toTimestamp17(new Date());
        await logNodeExecution(
          nodeId,
          nodeType,
          nodeText,
          NodeExecutionStatus.COMPLETED,
          nodeStartTime,
          nodeEndTime,
          inputData,
          executionResult.outputData,
        );
        completedNodes++;

        if (nodeType === 'condition-node') {
          const conditionResult = executionResult.outputData?.result === true;
          const nextEdges = edgeMap.get(nodeId) || [];
          for (const edge of nextEdges) {
            const sourceAnchorId = edge.sourceAnchorId || '';
            if (conditionResult && sourceAnchorId.includes('_output_true')) {
              await executeNode(edge.targetNodeId);
            } else if (
              !conditionResult &&
              sourceAnchorId.includes('_output_false')
            ) {
              await executeNode(edge.targetNodeId);
            }
          }
        } else if (nodeType === 'switch-node') {
          const matchedIndex = executionResult.outputData?.matchedIndex;
          const nextEdges = edgeMap.get(nodeId) || [];
          let matched = false;

          for (const edge of nextEdges) {
            const sourceAnchorId = edge.sourceAnchorId || '';
            if (
              matchedIndex !== undefined &&
              matchedIndex >= 0 &&
              sourceAnchorId.includes(`_output_${matchedIndex}`)
            ) {
              await executeNode(edge.targetNodeId);
              matched = true;
            }
          }

          if (!matched) {
            for (const edge of nextEdges) {
              const sourceAnchorId = edge.sourceAnchorId || '';
              if (sourceAnchorId.includes('_output_default')) {
                await executeNode(edge.targetNodeId);
              }
            }
          }
        } else {
          const nextEdges = edgeMap.get(nodeId) || [];
          for (const edge of nextEdges) {
            await executeNode(edge.targetNodeId);
          }
        }
      };

      await executeNode(startNode.id);

      const endOutput = outputCache.get(endNode.id) || {};

      savedExecution.status = ExecutionStatus.COMPLETED;
      savedExecution.endTime = toTimestamp17(new Date());
      savedExecution.resultSummary = JSON.stringify(endOutput);
      await this.workflowExecutionRepository.save(savedExecution);

      await logExecution(
        LogLevel.INFO,
        '工作流执行完成',
        undefined,
        undefined,
        {
          status: ExecutionStatus.COMPLETED,
          resultSummary: endOutput,
          completedNodes: savedExecution.completedNodes,
          totalNodes: savedExecution.totalNodes,
        },
      );

      return {
        executionId: savedExecution.id,
        status: ExecutionStatus.COMPLETED,
        output: endOutput,
        startTime: savedExecution.startTime,
        endTime: savedExecution.endTime,
      };
    } catch (error) {
      savedExecution.status = ExecutionStatus.FAILED;
      savedExecution.endTime = toTimestamp17(new Date());
      savedExecution.errorMessage =
        error instanceof Error ? error.message : String(error);
      await this.workflowExecutionRepository.save(savedExecution);

      await logExecution(
        LogLevel.ERROR,
        `工作流执行失败: ${error instanceof Error ? error.message : String(error)}`,
        undefined,
        undefined,
        {
          status: ExecutionStatus.FAILED,
          errorMessage: error instanceof Error ? error.message : String(error),
        },
      );

      throw new InternalServerErrorException(
        `工作流执行失败: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  async executeWithProgress(
    workflowId: string,
    versionNumber: number,
    variables: Record<string, any>,
    executionId: string,
    executorId: string = 'system',
    executorName: string = 'System',
  ): Promise<{
    executionId: string;
    status: ExecutionStatus;
    output: Record<string, any>;
    startTime: string;
    endTime: string;
  }> {
    const workflow = await this.workflowRepository.findOne({
      where: { id: workflowId },
    });

    if (!workflow) {
      throw new NotFoundException(`工作流不存在: ${workflowId}`);
    }

    const version = await this.workflowVersionRepository.findOne({
      where: {
        workflowId: workflowId,
        versionNumber: versionNumber,
      },
    });

    if (!version) {
      throw new BadRequestException('版本不存在');
    }

    const snapshot = await this.workflowSnapshotRepository.findOne({
      where: { versionId: version.id },
    });

    if (!snapshot) {
      throw new BadRequestException('工作流快照不存在');
    }

    const execution = await this.workflowExecutionRepository.findOne({
      where: { id: executionId },
    });

    if (!execution) {
      throw new NotFoundException(`执行记录不存在: ${executionId}`);
    }

    const traceId = uuidv4();

    this.executionLogService.resetSequence(execution.id);

    await this.executionLogService.create(execution.id, {
      logLevel: LogLevel.INFO,
      message: '工作流开始执行',
      instanceId: workflow.instanceId,
      operatorId: executorId,
      source: 'workflow-engine',
      traceId,
      tags: ['workflow-start', 'execution'],
      metadata: {
        workflowId,
        versionNumber,
        inputVariables: variables,
        executorId,
        executorName,
      },
    });

    const logExecution = async (
      level: LogLevel,
      message: string,
      nodeId?: string,
      nodeType?: string,
      metadata?: Record<string, any>,
      options?: {
        executionTime?: number;
        source?: string;
        tags?: string[];
        logTime?: string;
      },
    ) => {
      try {
        await this.executionLogService.create(execution.id, {
          logLevel: level,
          message,
          nodeId,
          nodeType,
          metadata,
          instanceId: workflow.instanceId,
          operatorId: executorId,
          source: options?.source || nodeType || 'workflow',
          traceId,
          executionTime: options?.executionTime,
          tags: options?.tags || ['workflow-execution'],
          logTime: options?.logTime,
        });
      } catch (err) {
        console.error('记录执行日志失败:', err);
      }
    };

    const logNodeExecution = async (
      nodeId: string,
      nodeType: string,
      nodeText: string,
      status: NodeExecutionStatus,
      startTime?: string,
      endTime?: string,
      inputData?: any,
      outputData?: any,
      errorMessage?: string,
    ) => {
      const log = this.nodeExecutionLogRepository.create({
        executionId: execution.id,
        nodeId,
        nodeType,
        nodeText,
        status,
        startTime: startTime || toTimestamp17(new Date()),
        endTime,
        inputData,
        outputData,
        errorMessage,
        duration:
          endTime && startTime
            ? fromTimestamp17(endTime).getTime() -
              fromTimestamp17(startTime).getTime()
            : undefined,
      });
      await this.nodeExecutionLogRepository.save(log);

      const logLevel =
        status === NodeExecutionStatus.ERROR ? LogLevel.ERROR : LogLevel.INFO;
      const logMessage =
        status === NodeExecutionStatus.STARTED
          ? `节点 "${nodeText}" 开始执行`
          : status === NodeExecutionStatus.COMPLETED
            ? `节点 "${nodeText}" 执行完成`
            : `节点 "${nodeText}" 执行失败: ${errorMessage || '未知错误'}`;

      const executionTime =
        endTime && startTime
          ? fromTimestamp17(endTime).getTime() -
            fromTimestamp17(startTime).getTime()
          : undefined;

      await logExecution(
        logLevel,
        logMessage,
        nodeId,
        nodeType,
        {
          nodeText,
          status,
          startTime,
          endTime,
          duration: executionTime,
          inputData,
          outputData,
          errorMessage,
        },
        {
          executionTime,
          source: nodeType,
          tags: ['node-execution', nodeType],
        },
      );
    };

    const updateProgress = async (
      currentNodeId: string,
      nodeText: string,
      completed: number,
    ) => {
      execution.currentNodeId = currentNodeId;
      execution.currentNodeText = nodeText;
      execution.completedNodes = completed;
      await this.workflowExecutionRepository.save(execution);
    };

    let completedNodes = 0;
    const totalNodes = new Set<string>();

    try {
      const definition = snapshot.definition;
      const nodes = definition.nodes || [];
      const edges = definition.edges || [];

      const startNode = nodes.find((n: any) => n.type === 'start-node');
      const endNode = nodes.find((n: any) => n.type === 'end-node');

      if (!startNode) {
        throw new BadRequestException('工作流缺少开始节点');
      }

      if (!endNode) {
        throw new BadRequestException('工作流缺少结束节点');
      }

      const outputCache = new Map<string, any>();

      const inputVariables = startNode.properties?.inputVariables || [];

      const missingRequired: string[] = [];
      for (const variable of inputVariables) {
        if (variable.required) {
          const varName = variable.name || variable.id;
          if (
            variables[varName] === undefined &&
            variable.value === undefined
          ) {
            missingRequired.push(varName);
          }
        }
      }

      if (missingRequired.length > 0) {
        throw new BadRequestException(
          `必填变量未提供: ${missingRequired.join(', ')}`,
        );
      }

      const startOutput: Record<string, any> = {};
      for (const variable of inputVariables) {
        const varName = variable.name || variable.id;
        if (variables[varName] !== undefined) {
          let value = variables[varName];
          if (variable.type === 'string') {
            value = String(value);
          } else if (variable.type === 'number') {
            value = Number(value);
          } else if (variable.type === 'boolean') {
            if (typeof value === 'string') {
              value = value === 'true';
            } else {
              value = Boolean(value);
            }
          }
          startOutput[varName] = value;
        } else if (variable.value !== undefined) {
          startOutput[varName] = variable.value;
        }
      }

      outputCache.set(startNode.id, startOutput);

      const nodeMap = new Map<string, any>();
      nodes.forEach((node: any) => {
        nodeMap.set(node.id, node);
        totalNodes.add(node.id);
      });

      execution.totalNodes = totalNodes.size;
      await this.workflowExecutionRepository.save(execution);

      const edgeMap = new Map<string, any[]>();
      edges.forEach((edge: any) => {
        if (!edgeMap.has(edge.sourceNodeId)) {
          edgeMap.set(edge.sourceNodeId, []);
        }
        edgeMap.get(edge.sourceNodeId)!.push(edge);
      });

      const nodeDependencies = new Map<string, string[]>();
      edges.forEach((edge: any) => {
        if (!nodeDependencies.has(edge.targetNodeId)) {
          nodeDependencies.set(edge.targetNodeId, []);
        }
        nodeDependencies.get(edge.targetNodeId)!.push(edge.sourceNodeId);
      });

      const processedNodes = new Set<string>();

      const checkDependencies = (nodeId: string): boolean => {
        const deps = nodeDependencies.get(nodeId) || [];
        return deps.every((depId) => processedNodes.has(depId));
      };

      const getNodeText = (node: any): string => {
        if (!node) return '';
        const text = node.text;
        return typeof text === 'string' ? text : text?.value || '';
      };

      const executeWithRetry = async (
        executor: NodeExecutor,
        context: NodeExecutionContext,
        retries: number,
        retryDelay: number,
      ): Promise<NodeExecutionResult> => {
        let lastError: string | undefined;
        let attempt = 0;

        while (attempt <= retries) {
          try {
            const result = await executor(context);
            if (result.success) {
              return result;
            }
            lastError = result.error;
            if (attempt < retries) {
              await new Promise((resolve) => setTimeout(resolve, retryDelay));
            }
          } catch (error) {
            lastError = error instanceof Error ? error.message : String(error);
            if (attempt < retries) {
              await new Promise((resolve) => setTimeout(resolve, retryDelay));
            }
          }
          attempt++;
        }

        return {
          success: false,
          outputData: undefined,
          error: lastError || '执行失败',
          logs: [{ level: 'error', message: lastError || '执行失败' }],
        };
      };

      const executeWithTimeout = async <T>(
        promise: Promise<T>,
        timeoutMs: number,
      ): Promise<T> => {
        return Promise.race([
          promise,
          new Promise<never>((_, reject) =>
            setTimeout(
              () => reject(new Error(`执行超时 (${timeoutMs}ms)`)),
              timeoutMs,
            ),
          ),
        ]);
      };

      const executeNode = async (nodeId: string): Promise<void> => {
        if (processedNodes.has(nodeId)) return;

        const node = nodeMap.get(nodeId);
        if (!node) return;

        if (!checkDependencies(nodeId)) return;

        processedNodes.add(nodeId);

        const nodeType = node.type;
        const nodeText = getNodeText(node);
        const properties = node.properties || {};

        await updateProgress(nodeId, nodeText, completedNodes);

        const nodeStartTime = toTimestamp17(new Date());
        await logNodeExecution(
          nodeId,
          nodeType,
          nodeText,
          NodeExecutionStatus.STARTED,
          nodeStartTime,
        );

        const prevEdges = edges.filter((e: any) => e.targetNodeId === nodeId);
        let inputData: any = {};

        if (nodeType === 'start-node') {
          inputData = outputCache.get(nodeId) || {};
        } else if (prevEdges.length > 0) {
          const sourceNode = nodeMap.get(prevEdges[0].sourceNodeId);
          if (sourceNode) {
            inputData = outputCache.get(sourceNode.id) || {};
          }
        }

        const executor = nodeRegistry.getExecutor(nodeType);

        if (!executor) {
          console.warn(`未找到节点类型 "${nodeType}" 的执行器，跳过执行`);
          outputCache.set(nodeId, inputData);
          const nodeEndTime = toTimestamp17(new Date());
          await logNodeExecution(
            nodeId,
            nodeType,
            nodeText,
            NodeExecutionStatus.COMPLETED,
            nodeStartTime,
            nodeEndTime,
            inputData,
            inputData,
          );
          completedNodes++;
          const nextEdges = edgeMap.get(nodeId) || [];
          for (const edge of nextEdges) {
            await executeNode(edge.targetNodeId);
          }
          return;
        }

        const context: NodeExecutionContext = {
          nodeId: node.id,
          nodeType: nodeType,
          nodeText: nodeText,
          properties: properties,
          inputData: inputData,
          outputCache: outputCache,
          logExecution: async (level, message, details, duration) => {
            const logLevelMap: Record<string, LogLevel> = {
              info: LogLevel.INFO,
              warning: LogLevel.WARN,
              error: LogLevel.ERROR,
              debug: LogLevel.DEBUG,
            };
            await logExecution(
              logLevelMap[level] || LogLevel.INFO,
              message,
              nodeId,
              nodeType,
              {
                ...details,
                nodeText,
                duration,
              },
              {
                logTime: nodeStartTime,
                executionTime: duration,
              },
            );
          },
        };

        const retries = properties.retries || 0;
        const retryDelay = properties.retryDelay || 1000;

        let timeout = properties.timeout || 30000;
        if (nodeType === 'delay-node') {
          const delayValue = properties.timeout ?? 1000;
          const units = properties.units || 'milliseconds';
          let delayMs = delayValue;
          if (units === 'seconds') delayMs = delayValue * 1000;
          if (units === 'minutes') delayMs = delayValue * 60000;
          timeout = delayMs + 5000;
        }

        let executionResult: NodeExecutionResult;

        try {
          executionResult = await executeWithTimeout(
            executeWithRetry(executor, context, retries, retryDelay),
            timeout,
          );
        } catch (error) {
          executionResult = {
            success: false,
            outputData: undefined,
            error: error instanceof Error ? error.message : String(error),
            logs: [
              {
                level: 'error',
                message: error instanceof Error ? error.message : String(error),
              },
            ],
          };
        }

        if (!executionResult.success) {
          const nodeEndTime = toTimestamp17(new Date());
          await logNodeExecution(
            nodeId,
            nodeType,
            nodeText,
            NodeExecutionStatus.ERROR,
            nodeStartTime,
            nodeEndTime,
            inputData,
            undefined,
            executionResult.error,
          );
          throw new BadRequestException(
            `节点 "${nodeText}" 执行失败: ${executionResult.error || '未知错误'}`,
          );
        }

        outputCache.set(nodeId, executionResult.outputData);

        const nodeEndTime = toTimestamp17(new Date());
        await logNodeExecution(
          nodeId,
          nodeType,
          nodeText,
          NodeExecutionStatus.COMPLETED,
          nodeStartTime,
          nodeEndTime,
          inputData,
          executionResult.outputData,
        );
        completedNodes++;

        if (nodeType === 'condition-node') {
          const conditionResult = executionResult.outputData?.result === true;
          const nextEdges = edgeMap.get(nodeId) || [];
          for (const edge of nextEdges) {
            const sourceAnchorId = edge.sourceAnchorId || '';
            if (conditionResult && sourceAnchorId.includes('_output_true')) {
              await executeNode(edge.targetNodeId);
            } else if (
              !conditionResult &&
              sourceAnchorId.includes('_output_false')
            ) {
              await executeNode(edge.targetNodeId);
            }
          }
        } else if (nodeType === 'switch-node') {
          const matchedIndex = executionResult.outputData?.matchedIndex;
          const nextEdges = edgeMap.get(nodeId) || [];
          let matched = false;

          for (const edge of nextEdges) {
            const sourceAnchorId = edge.sourceAnchorId || '';
            if (
              matchedIndex !== undefined &&
              matchedIndex >= 0 &&
              sourceAnchorId.includes(`_output_${matchedIndex}`)
            ) {
              await executeNode(edge.targetNodeId);
              matched = true;
            }
          }

          if (!matched) {
            for (const edge of nextEdges) {
              const sourceAnchorId = edge.sourceAnchorId || '';
              if (sourceAnchorId.includes('_output_default')) {
                await executeNode(edge.targetNodeId);
              }
            }
          }
        } else {
          const nextEdges = edgeMap.get(nodeId) || [];
          for (const edge of nextEdges) {
            await executeNode(edge.targetNodeId);
          }
        }
      };

      await executeNode(startNode.id);

      const endOutput = outputCache.get(endNode.id) || {};

      execution.status = ExecutionStatus.COMPLETED;
      execution.endTime = toTimestamp17(new Date());
      execution.resultSummary = JSON.stringify(endOutput);
      await this.workflowExecutionRepository.save(execution);

      await logExecution(
        LogLevel.INFO,
        '工作流执行完成',
        undefined,
        undefined,
        {
          status: ExecutionStatus.COMPLETED,
          resultSummary: endOutput,
          completedNodes: execution.completedNodes,
          totalNodes: execution.totalNodes,
        },
      );

      return {
        executionId: execution.id,
        status: ExecutionStatus.COMPLETED,
        output: endOutput,
        startTime: execution.startTime,
        endTime: execution.endTime,
      };
    } catch (error) {
      execution.status = ExecutionStatus.FAILED;
      execution.endTime = toTimestamp17(new Date());
      execution.errorMessage =
        error instanceof Error ? error.message : String(error);
      await this.workflowExecutionRepository.save(execution);

      await logExecution(
        LogLevel.ERROR,
        `工作流执行失败: ${error instanceof Error ? error.message : String(error)}`,
        undefined,
        undefined,
        {
          status: ExecutionStatus.FAILED,
          errorMessage: error instanceof Error ? error.message : String(error),
        },
      );

      throw new InternalServerErrorException(
        `工作流执行失败: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  async getExecutionInfo(id: string): Promise<ExecutionInfoResult> {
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

    const snapshot = await this.workflowSnapshotRepository.findOne({
      where: { versionId: currentVersion.id },
    });

    if (!snapshot) {
      throw new NotFoundException(`工作流快照不存在`);
    }

    const definition = snapshot.definition;
    const nodes = definition?.nodes || [];

    const startNode = nodes.find((node: any) => node.type === 'start-node');
    const endNode = nodes.find((node: any) => node.type === 'end-node');

    const inputVariables: VariableDefinition[] =
      startNode?.properties?.inputVariables || [];
    const outputVariables: VariableDefinition[] =
      endNode?.properties?.outputVariables || [];

    const appUrl =
      this.configService.get<string>('APP_URL') || 'http://localhost:3000';
    const executionUrl = `${appUrl}/workflow/${id}/execute`;

    return {
      workflowId: id,
      executionUrl,
      inputVariables,
      outputVariables,
    };
  }
}
