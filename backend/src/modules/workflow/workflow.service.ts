import {
  Injectable,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4 } from 'uuid';
import { CreateWorkflowDto } from './dto/create-workflow.dto';
import { UpdateWorkflowDto } from './dto/update-workflow.dto';
import { ExecuteWorkflowDto } from './dto/execute-workflow.dto';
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
import { PrismaService } from '../../prisma/prisma.service';
import { PaginationService } from '../../common/services/pagination.service';
import { PaginatedResult } from '../../common/interfaces/pagination.interface';
import './executors/nodes';

export interface QueryWorkflowDto {
  page?: number;
  limit?: number;
  creatorId?: string;
  name?: string;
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
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly statusHistoryService: WorkflowStatusHistoryService,
    private readonly executionLogService: WorkflowExecutionLogService,
    private readonly paginationService: PaginationService,
  ) {}

  async create(createWorkflowDto: CreateWorkflowDto) {
    return this.prisma.$transaction(async (tx) => {
      const savedWorkflow = await tx.workflow.create({
        data: {
          ...createWorkflowDto,
          instanceId: generateInstanceId(),
          status: 'draft',
          currentVersion: 1,
          currentVersionStatus: 'draft',
        },
      });

      const savedVersion = await tx.workflowVersion.create({
        data: {
          workflowId: savedWorkflow.id,
          versionNumber: 1,
          description: '初始版本',
          creatorId: createWorkflowDto.creatorId,
          creatorName: createWorkflowDto.creatorName,
          status: 'draft',
        },
      });

      const defaultDefinition = {
        nodes: [],
        edges: [],
      };

      await tx.workflowSnapshot.create({
        data: {
          workflowId: savedWorkflow.id,
          versionId: savedVersion.id,
          definition: defaultDefinition,
        },
      });

      return savedWorkflow;
    });
  }

  async findAll(query: QueryWorkflowDto): Promise<PaginatedResult<any>> {
    const whereCondition: Prisma.WorkflowWhereInput = {
      deletedAt: null,
    };
    if (query.creatorId) {
      whereCondition.creatorId = query.creatorId;
    }
    if (query.name) {
      whereCondition.name = { contains: query.name };
    }

    return this.paginationService.paginate(this.prisma.workflow, {
      page: query.page,
      limit: query.limit,
      where: whereCondition,
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });
  }

  async findOne(id: string) {
    const workflow = await this.prisma.findUniqueWithSoftDelete('workflow', {
      where: { id },
    });
    if (!workflow) {
      throw new NotFoundException(`Workflow with ID "${id}" not found`);
    }
    return workflow;
  }

  async findByInstanceId(instanceId: string) {
    const workflow = await this.prisma.findUniqueWithSoftDelete('workflow', {
      where: { instanceId },
    });
    if (!workflow) {
      throw new NotFoundException(
        `Workflow with instanceId "${instanceId}" not found`,
      );
    }
    return workflow;
  }

  async update(id: string, updateWorkflowDto: UpdateWorkflowDto) {
    await this.findOne(id);
    return await this.prisma.workflow.update({
      where: { id },
      data: updateWorkflowDto,
    });
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.deleteWithSoftDelete('workflow', {
      where: { id },
    });
  }

  async publish(id: string, versionNumber?: number) {
    const workflow = await this.prisma.findUniqueWithSoftDelete('workflow', {
      where: { id },
    });

    if (!workflow) {
      throw new NotFoundException(`Workflow with ID "${id}" not found`);
    }

    const targetVersionNumber = versionNumber ?? workflow.currentVersion;

    const targetVersion = await this.prisma.workflowVersion.findFirst({
      where: {
        workflowId: id,
        versionNumber: targetVersionNumber,
      },
    });

    if (!targetVersion) {
      throw new NotFoundException(`版本 ${targetVersionNumber} 不存在`);
    }

    if (targetVersion.status === 'published') {
      throw new BadRequestException(
        `版本 ${targetVersionNumber} 已发布，无需重复发布`,
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const currentPublishedVersion = await tx.workflowVersion.findFirst({
        where: { workflowId: id, status: 'published' },
      });

      if (currentPublishedVersion) {
        await tx.workflowVersion.update({
          where: { id: currentPublishedVersion.id },
          data: { status: 'history' },
        });
      }

      await tx.workflowVersion.update({
        where: { id: targetVersion.id },
        data: { status: 'published' },
      });

      const previousStatus = workflow.status;
      const updatedWorkflow = await tx.workflow.update({
        where: { id },
        data: {
          status: 'published',
          currentVersionStatus: 'published',
          latestPublishedVersion: targetVersion.versionNumber,
          latestPublishedAt: new Date(),
        },
      });

      await this.statusHistoryService.create(
        id,
        {
          fromStatus: previousStatus,
          toStatus: 'published',
          changedById: targetVersion.creatorId,
          changedByName: targetVersion.creatorName,
          reason: `发布版本 ${targetVersion.versionNumber}`,
        } as any,
        tx,
      );

      return updatedWorkflow;
    });
  }

  async execute(
    id: string,
    executeWorkflowDto: ExecuteWorkflowDto,
    executorId: string = 'system',
    executorName: string = 'System',
  ): Promise<{
    executionId: string;
    status: string;
    output: Record<string, any>;
    startTime: string;
    endTime: string;
  }> {
    const workflow = await this.prisma.findUniqueWithSoftDelete('workflow', {
      where: { id },
    });

    if (!workflow) {
      throw new NotFoundException(`工作流不存在: ${id}`);
    }

    if (!workflow.latestPublishedVersion) {
      throw new BadRequestException('工作流没有已发布的版本，无法执行');
    }

    const publishedVersion = await this.prisma.workflowVersion.findFirst({
      where: {
        workflowId: id,
        versionNumber: workflow.latestPublishedVersion,
        status: 'published',
      },
    });

    if (!publishedVersion) {
      throw new BadRequestException('已发布版本不存在');
    }

    const snapshot = await this.prisma.workflowSnapshot.findFirst({
      where: { versionId: publishedVersion.id },
    });

    if (!snapshot) {
      throw new BadRequestException('工作流快照不存在');
    }

    const savedExecution = await this.prisma.workflowExecution.create({
      data: {
        workflowId: id,
        versionNumber: workflow.latestPublishedVersion,
        status: 'pending',
        executorId,
        executorName,
        inputVariables: executeWorkflowDto.variables || {},
      },
    });

    const updatedExecution = await this.prisma.workflowExecution.update({
      where: { id: savedExecution.id },
      data: {
        status: 'running',
        startTime: toTimestamp17(new Date()),
      },
    });

    const traceId = uuidv4();

    await this.executionLogService.create(updatedExecution.id, {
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
        await this.executionLogService.create(updatedExecution.id, {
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
      status: string,
      startTime?: string,
      endTime?: string,
      inputData?: any,
      outputData?: any,
      errorMessage?: string,
    ) => {
      await this.prisma.workflowNodeExecutionLog.create({
        data: {
          executionId: updatedExecution.id,
          nodeId,
          nodeType,
          nodeText,
          status: status as any,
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
        },
      });
    };

    const updateProgress = async (
      currentNodeId: string,
      nodeText: string,
      completed: number,
    ) => {
      await this.prisma.workflowExecution.update({
        where: { id: updatedExecution.id },
        data: {
          currentNodeId,
          currentNodeText: nodeText,
          completedNodes: completed,
        },
      });
    };

    let completedNodes = 0;
    const totalNodes = new Set<string>();

    try {
      const definition = snapshot.definition as any;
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

      await this.prisma.workflowExecution.update({
        where: { id: updatedExecution.id },
        data: { totalNodes: totalNodes.size },
      });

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
            'completed',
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
            'error',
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
        const logInputData =
          executionResult.inputData !== undefined
            ? executionResult.inputData
            : inputData;
        await logNodeExecution(
          nodeId,
          nodeType,
          nodeText,
          'completed',
          nodeStartTime,
          nodeEndTime,
          logInputData,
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

      const finalExecution = await this.prisma.workflowExecution.update({
        where: { id: updatedExecution.id },
        data: {
          status: 'completed',
          endTime: toTimestamp17(new Date()),
          resultSummary: JSON.stringify(endOutput),
        },
      });

      await logExecution(
        LogLevel.INFO,
        '工作流执行完成',
        undefined,
        undefined,
        {
          status: 'completed',
          resultSummary: endOutput,
          completedNodes: finalExecution.completedNodes,
          totalNodes: finalExecution.totalNodes,
        },
      );

      return {
        executionId: finalExecution.id,
        status: finalExecution.status,
        output: endOutput,
        startTime: finalExecution.startTime || '',
        endTime: finalExecution.endTime || '',
      };
    } catch (error) {
      await this.prisma.workflowExecution.update({
        where: { id: updatedExecution.id },
        data: {
          status: 'failed',
          endTime: toTimestamp17(new Date()),
          errorMessage: error instanceof Error ? error.message : String(error),
        },
      });

      await logExecution(
        LogLevel.ERROR,
        `工作流执行失败: ${error instanceof Error ? error.message : String(error)}`,
        undefined,
        undefined,
        {
          status: 'failed',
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
    status: string;
    output: Record<string, any>;
    startTime: string;
    endTime: string;
  }> {
    const workflow = await this.prisma.findUniqueWithSoftDelete('workflow', {
      where: { id: workflowId },
    });

    if (!workflow) {
      throw new NotFoundException(`工作流不存在: ${workflowId}`);
    }

    const version = await this.prisma.workflowVersion.findFirst({
      where: {
        workflowId: workflowId,
        versionNumber: versionNumber,
      },
    });

    if (!version) {
      throw new BadRequestException('版本不存在');
    }

    const snapshot = await this.prisma.workflowSnapshot.findFirst({
      where: { versionId: version.id },
    });

    if (!snapshot) {
      throw new BadRequestException('工作流快照不存在');
    }

    const execution = await this.prisma.workflowExecution.findUnique({
      where: { id: executionId },
    });

    if (!execution) {
      throw new NotFoundException(`执行记录不存在: ${executionId}`);
    }

    const traceId = uuidv4();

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
      status: string,
      startTime?: string,
      endTime?: string,
      inputData?: any,
      outputData?: any,
      errorMessage?: string,
    ) => {
      await this.prisma.workflowNodeExecutionLog.create({
        data: {
          executionId: execution.id,
          nodeId,
          nodeType,
          nodeText,
          status: status as any,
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
        },
      });
    };

    const updateProgress = async (
      currentNodeId: string,
      nodeText: string,
      completed: number,
    ) => {
      await this.prisma.workflowExecution.update({
        where: { id: execution.id },
        data: {
          currentNodeId,
          currentNodeText: nodeText,
          completedNodes: completed,
        },
      });
    };

    const checkExecutionCancelled = async (): Promise<boolean> => {
      const currentExecution = await this.prisma.workflowExecution.findUnique({
        where: { id: execution.id },
        select: { status: true },
      });
      return currentExecution?.status === 'cancelled';
    };

    let completedNodes = 0;
    const totalNodes = new Set<string>();

    try {
      const definition = snapshot.definition as any;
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

      await this.prisma.workflowExecution.update({
        where: { id: execution.id },
        data: { totalNodes: totalNodes.size },
      });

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

        if (await checkExecutionCancelled()) {
          await logExecution(
            LogLevel.INFO,
            '工作流执行已取消',
            undefined,
            undefined,
            { status: 'cancelled', nodeId },
          );
          throw new Error('WORKFLOW_CANCELLED');
        }

        const node = nodeMap.get(nodeId);
        if (!node) return;

        if (!checkDependencies(nodeId)) return;

        processedNodes.add(nodeId);

        const nodeType = node.type;
        const nodeText = getNodeText(node);
        const properties = node.properties || {};

        await updateProgress(nodeId, nodeText, completedNodes);

        const nodeStartTime = toTimestamp17(new Date());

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
            'completed',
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
            'error',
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
        const logInputData =
          executionResult.inputData !== undefined
            ? executionResult.inputData
            : inputData;
        await logNodeExecution(
          nodeId,
          nodeType,
          nodeText,
          'completed',
          nodeStartTime,
          nodeEndTime,
          logInputData,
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

      const finalExecution = await this.prisma.workflowExecution.update({
        where: { id: execution.id },
        data: {
          status: 'completed',
          endTime: toTimestamp17(new Date()),
          resultSummary: JSON.stringify(endOutput),
        },
      });

      await logExecution(
        LogLevel.INFO,
        '工作流执行完成',
        undefined,
        undefined,
        {
          status: 'completed',
          resultSummary: endOutput,
          completedNodes: finalExecution.completedNodes,
          totalNodes: finalExecution.totalNodes,
        },
      );

      return {
        executionId: finalExecution.id,
        status: finalExecution.status,
        output: endOutput,
        startTime: finalExecution.startTime || '',
        endTime: finalExecution.endTime || '',
      };
    } catch (error) {
      if (error instanceof Error && error.message === 'WORKFLOW_CANCELLED') {
        return {
          executionId: execution.id,
          status: 'cancelled',
          output: {},
          startTime: execution.startTime || '',
          endTime: toTimestamp17(new Date()),
        };
      }

      await this.prisma.workflowExecution.update({
        where: { id: execution.id },
        data: {
          status: 'failed',
          endTime: toTimestamp17(new Date()),
          errorMessage: error instanceof Error ? error.message : String(error),
        },
      });

      await logExecution(
        LogLevel.ERROR,
        `工作流执行失败: ${error instanceof Error ? error.message : String(error)}`,
        undefined,
        undefined,
        {
          status: 'failed',
          errorMessage: error instanceof Error ? error.message : String(error),
        },
      );

      throw new InternalServerErrorException(
        `工作流执行失败: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  async getExecutionInfo(id: string): Promise<ExecutionInfoResult> {
    const workflow = await this.prisma.findUniqueWithSoftDelete('workflow', {
      where: { id },
    });

    if (!workflow) {
      throw new NotFoundException(`Workflow with ID "${id}" not found`);
    }

    const currentVersion = await this.prisma.workflowVersion.findFirst({
      where: {
        workflowId: id,
        versionNumber: workflow.currentVersion,
      },
    });

    if (!currentVersion) {
      throw new NotFoundException(`当前版本不存在`);
    }

    const snapshot = await this.prisma.workflowSnapshot.findFirst({
      where: { versionId: currentVersion.id },
    });

    if (!snapshot) {
      throw new NotFoundException(`工作流快照不存在`);
    }

    const definition = snapshot.definition as any;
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
