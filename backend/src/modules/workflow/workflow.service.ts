import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { PaginatedResult } from '@/common/interfaces/pagination.interface';
import { PaginationService } from '@/common/services/pagination.service';
import { fromTimestamp17, toTimestamp17 } from '@/common/utils/timestamp.util';
import { PrismaService } from '@/prisma/prisma.service';
import { LogLevel } from '@/modules/workflow-execution-log/entities/workflow-execution-log.entity';
import { WorkflowExecutionLogService } from '@/modules/workflow-execution-log/workflow-execution-log.service';
import { WorkflowStatusHistoryService } from '@/modules/workflow-status-history/workflow-status-history.service';
import { CreateWorkflowDto } from './dto/create-workflow.dto';
import { ExecuteWorkflowDto } from './dto/execute-workflow.dto';
import { UpdateWorkflowDto } from './dto/update-workflow.dto';
import {
  nodeRegistry,
  type NodeExecutionContext,
  type NodeExecutionResult,
} from './executors';
import './executors/nodes';
import {
  buildNodeMaps,
  checkNodeDependencies,
  executeWithRetry,
  executeWithTimeout,
  getNodeText,
  prepareStartOutput,
  validateInputVariables,
  validateWorkflowDefinition,
} from './executors/utils/workflow-execution-helpers';
import { createWorkflowLogger } from './executors/utils/workflow-execution-logger';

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
    await this.checkNameUnique(createWorkflowDto.name);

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

    if (updateWorkflowDto.name) {
      await this.checkNameUnique(updateWorkflowDto.name, id);
    }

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

  private async checkNameUnique(
    name: string,
    excludeId?: string,
  ): Promise<void> {
    const existing = await this.prisma.workflow.findFirst({
      where: {
        name,
        deletedAt: null,
        ...(excludeId && { NOT: { id: excludeId } }),
      },
    });

    if (existing) {
      throw new BadRequestException(
        `工作流名称 "${name}" 已存在，请使用其他名称`,
      );
    }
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
        inputVariables: executeWorkflowDto.inputData || {},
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

    const logger = createWorkflowLogger({
      executionId: updatedExecution.id,
      workflowId: id,
      instanceId: workflow.instanceId,
      versionNumber: workflow.latestPublishedVersion,
      executorId,
      executorName,
      traceId,
      createLog: async (params) => {
        await this.executionLogService.create(updatedExecution.id, params);
      },
    });

    await logger.logWorkflowStart(executeWorkflowDto.inputData);

    const logExecution = logger.getLogExecution();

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
      previousNodeId?: string | null,
    ) => {
      await this.prisma.workflowExecution.update({
        where: { id: updatedExecution.id },
        data: {
          currentNodeId,
          previousNodeId,
          currentNodeText: nodeText,
          completedNodes: completed,
        },
      });
    };

    let completedNodes = 0;

    try {
      const definition = snapshot.definition as any;
      const nodes = definition.nodes || [];
      const edges = definition.edges || [];

      // 使用辅助函数验证工作流定义
      const { startNode, endNode } = validateWorkflowDefinition(nodes);

      const outputCache = new Map<string, any>();

      const inputVariables = startNode.properties?.inputVariables || [];
      const variables = executeWorkflowDto.inputData || {};

      // 使用辅助函数验证输入变量
      const missingRequired = validateInputVariables(inputVariables, variables);
      if (missingRequired.length > 0) {
        throw new BadRequestException(
          `必填变量未提供: ${missingRequired.join(', ')}`,
        );
      }

      // 使用辅助函数准备开始节点输出
      const startOutput = prepareStartOutput(inputVariables, variables);
      outputCache.set(startNode.id, startOutput);

      // 使用辅助函数构建节点映射
      const {
        nodeMap,
        edgeMap,
        nodeDependencies,
        nodeIdToTextMap,
        totalNodes,
      } = buildNodeMaps(nodes, edges);

      await this.prisma.workflowExecution.update({
        where: { id: updatedExecution.id },
        data: { totalNodes: totalNodes.size },
      });

      const processedNodes = new Set<string>();
      let lastExecutedNodeId: string | null = null;

      const executeNode = async (nodeId: string): Promise<void> => {
        if (processedNodes.has(nodeId)) return;

        const node = nodeMap.get(nodeId);
        if (!node) return;

        // 使用辅助函数检查节点依赖
        if (
          !checkNodeDependencies(
            nodeId,
            nodeDependencies,
            processedNodes,
            nodeMap,
          )
        )
          return;

        processedNodes.add(nodeId);

        const nodeType = node.type;
        const nodeText = getNodeText(node);
        const properties = node.properties || {};

        const currentPreviousNodeId = lastExecutedNodeId;
        await updateProgress(
          nodeId,
          nodeText,
          completedNodes,
          currentPreviousNodeId,
        );
        lastExecutedNodeId = nodeId;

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
          nodeIdToTextMap: nodeIdToTextMap,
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

      await logger.logWorkflowComplete(
        endOutput,
        finalExecution.completedNodes,
        finalExecution.totalNodes,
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

      await logger.logWorkflowFailed(
        error instanceof Error ? error.message : String(error),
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

    const actualVariables =
      (execution.inputVariables as Record<string, any>) || variables || {};

    const traceId = uuidv4();

    const logger = createWorkflowLogger({
      executionId: execution.id,
      workflowId,
      instanceId: workflow.instanceId,
      versionNumber,
      executorId,
      executorName,
      traceId,
      createLog: async (params) => {
        await this.executionLogService.create(execution.id, params);
      },
    });

    await logger.logWorkflowStart(actualVariables);

    const logExecution = logger.getLogExecution();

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
      previousNodeId?: string | null,
    ) => {
      await this.prisma.workflowExecution.update({
        where: { id: execution.id },
        data: {
          currentNodeId,
          previousNodeId,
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

    try {
      const definition = snapshot.definition as any;
      const nodes = definition.nodes || [];
      const edges = definition.edges || [];

      // 使用辅助函数验证工作流定义
      const { startNode, endNode } = validateWorkflowDefinition(nodes);

      const outputCache = new Map<string, any>();

      const inputVariables = startNode.properties?.inputVariables || [];

      // 使用辅助函数验证输入变量
      const missingRequired = validateInputVariables(
        inputVariables,
        actualVariables,
      );
      if (missingRequired.length > 0) {
        throw new BadRequestException(
          `必填变量未提供: ${missingRequired.join(', ')}`,
        );
      }

      // 使用辅助函数准备开始节点输出
      const startOutput = prepareStartOutput(inputVariables, actualVariables);
      outputCache.set(startNode.id, startOutput);

      // 使用辅助函数构建节点映射
      const {
        nodeMap,
        edgeMap,
        nodeDependencies,
        nodeIdToTextMap,
        totalNodes,
      } = buildNodeMaps(nodes, edges);

      await this.prisma.workflowExecution.update({
        where: { id: execution.id },
        data: { totalNodes: totalNodes.size },
      });

      const processedNodes = new Set<string>();
      let lastExecutedNodeId: string | null = null;

      const executeNode = async (nodeId: string): Promise<void> => {
        if (processedNodes.has(nodeId)) return;

        if (await checkExecutionCancelled()) {
          await logger.logWorkflowCancelled(nodeId);
          throw new Error('WORKFLOW_CANCELLED');
        }

        const node = nodeMap.get(nodeId);
        if (!node) return;

        // 使用辅助函数检查节点依赖
        if (
          !checkNodeDependencies(
            nodeId,
            nodeDependencies,
            processedNodes,
            nodeMap,
          )
        )
          return;

        processedNodes.add(nodeId);

        const nodeType = node.type;
        const nodeText = getNodeText(node);
        const properties = node.properties || {};

        const currentPreviousNodeId = lastExecutedNodeId;
        await updateProgress(
          nodeId,
          nodeText,
          completedNodes,
          currentPreviousNodeId,
        );
        lastExecutedNodeId = nodeId;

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
          nodeIdToTextMap: nodeIdToTextMap,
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

      await logger.logWorkflowComplete(
        endOutput,
        finalExecution.completedNodes,
        finalExecution.totalNodes,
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

      await logger.logWorkflowFailed(
        error instanceof Error ? error.message : String(error),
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
