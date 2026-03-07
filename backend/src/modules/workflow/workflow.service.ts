import {
  Injectable,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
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
    private readonly dataSource: DataSource,
    private readonly configService: ConfigService,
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

  async publish(id: string): Promise<Workflow> {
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

      currentVersion.status = WorkflowVersionStatus.PUBLISHED;
      await queryRunner.manager.save(currentVersion);

      workflow.status = WorkflowStatus.PUBLISHED;
      workflow.currentVersionStatus = CurrentVersionStatus.PUBLISHED;
      workflow.latestPublishedVersion = workflow.currentVersion;
      workflow.latestPublishedAt = new Date();
      await queryRunner.manager.save(workflow);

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
    startTime: Date;
    endTime: Date;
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
      status: ExecutionStatus.RUNNING,
      startTime: new Date(),
      executorId,
      executorName,
    });
    const savedExecution =
      await this.workflowExecutionRepository.save(execution);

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
          startOutput[varName] = variables[varName];
        } else if (variable.value !== undefined) {
          startOutput[varName] = variable.value;
        }
      }

      outputCache.set(startNode.id, startOutput);

      const nodeMap = new Map<string, any>();
      nodes.forEach((node: any) => {
        nodeMap.set(node.id, node);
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

      const executeNode = async (nodeId: string): Promise<void> => {
        if (processedNodes.has(nodeId)) return;

        const node = nodeMap.get(nodeId);
        if (!node) return;

        if (!checkDependencies(nodeId)) return;

        processedNodes.add(nodeId);

        if (node.type === 'start-node') {
          const nextEdges = edgeMap.get(nodeId) || [];
          for (const edge of nextEdges) {
            await executeNode(edge.targetNodeId);
          }
          return;
        }

        if (node.type === 'end-node') {
          const outputVariables = node.properties?.outputVariables || [];
          const output: Record<string, any> = {};

          for (const variable of outputVariables) {
            const varName = variable.name || variable.id;
            let value: any = undefined;

            if (variable.isFixedValue) {
              value = variable.fixedValue;
            } else if (variable.sourceNodeId) {
              const nodeOutput = outputCache.get(variable.sourceNodeId);
              if (nodeOutput !== undefined) {
                value = variable.sourceFieldPath
                  ? this.getNestedValue(nodeOutput, variable.sourceFieldPath)
                  : nodeOutput;
              }
            }

            output[varName] = value;
          }

          outputCache.set(nodeId, output);
          return;
        }

        const prevEdges = edges.filter((e: any) => e.targetNodeId === nodeId);
        let inputData: any = {};

        if (prevEdges.length > 0) {
          const sourceNode = nodeMap.get(prevEdges[0].sourceNodeId);
          if (sourceNode) {
            inputData = outputCache.get(sourceNode.id) || {};
          }
        }

        const nodeOutput = await this.executeNodeByType(
          node,
          inputData,
          outputCache,
        );
        outputCache.set(nodeId, nodeOutput);

        const nextEdges = edgeMap.get(nodeId) || [];
        for (const edge of nextEdges) {
          await executeNode(edge.targetNodeId);
        }
      };

      await executeNode(startNode.id);

      const endOutput = outputCache.get(endNode.id) || {};

      savedExecution.status = ExecutionStatus.COMPLETED;
      savedExecution.endTime = new Date();
      savedExecution.resultSummary = JSON.stringify(endOutput);
      await this.workflowExecutionRepository.save(savedExecution);

      return {
        executionId: savedExecution.id,
        status: ExecutionStatus.COMPLETED,
        output: endOutput,
        startTime: savedExecution.startTime,
        endTime: savedExecution.endTime,
      };
    } catch (error) {
      savedExecution.status = ExecutionStatus.FAILED;
      savedExecution.endTime = new Date();
      savedExecution.errorMessage =
        error instanceof Error ? error.message : String(error);
      await this.workflowExecutionRepository.save(savedExecution);

      throw new InternalServerErrorException(
        `工作流执行失败: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  private async executeNodeByType(
    node: any,
    inputData: any,
    outputCache: Map<string, any>,
  ): Promise<any> {
    const nodeType = node.type;
    const properties = node.properties || {};

    switch (nodeType) {
      case 'http-node':
        return await this.executeHttpNode(properties, inputData);
      case 'delay-node':
        return await this.executeDelayNode(properties, inputData);
      case 'condition-node':
        return this.executeConditionNode(properties, inputData);
      case 'switch-node':
        return this.executeSwitchNode(properties, inputData, outputCache);
      default:
        return inputData;
    }
  }

  private async executeHttpNode(properties: any, inputData: any): Promise<any> {
    const url = properties.url;
    const method = properties.method || 'GET';
    const headers = properties.headers || {};
    const body = properties.body;

    if (!url) {
      throw new BadRequestException('HTTP节点缺少URL');
    }

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
        body: method !== 'GET' ? JSON.stringify(body || inputData) : undefined,
      });

      const data = await response.json();
      return {
        status: response.status,
        data,
      };
    } catch (error) {
      throw new Error(
        `HTTP请求失败: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  private async executeDelayNode(
    properties: any,
    inputData: any,
  ): Promise<any> {
    const timeout = properties.timeout || 1000;
    const units = properties.units || 'milliseconds';

    let delayMs: number;
    switch (units) {
      case 'seconds':
        delayMs = timeout * 1000;
        break;
      case 'minutes':
        delayMs = timeout * 60000;
        break;
      case 'milliseconds':
      default:
        delayMs = timeout;
    }

    await new Promise((resolve) => setTimeout(resolve, delayMs));
    return inputData;
  }

  private executeConditionNode(properties: any, inputData: any): any {
    const rules = properties.rules || [];
    const conjunction = properties.conjunction || 'and';

    const results = rules.map((rule: any) => {
      return this.evaluateRule(rule, inputData);
    });

    const result =
      conjunction === 'and'
        ? results.every((r: boolean) => r)
        : results.some((r: boolean) => r);

    return { result };
  }

  private executeSwitchNode(
    properties: any,
    inputData: any,
    _outputCache: Map<string, any>,
  ): any {
    const cases = properties.cases || [];
    const defaultCase = properties.defaultCase;

    for (let i = 0; i < cases.length; i++) {
      const caseItem = cases[i];
      const ruleResult = this.evaluateRule(caseItem.rule, inputData);
      if (ruleResult) {
        return {
          matchedIndex: i,
          matchedCase: caseItem,
        };
      }
    }

    return {
      matchedIndex: -1,
      matchedCase: defaultCase,
    };
  }

  private evaluateRule(rule: any, data: any): boolean {
    if (!rule) return false;

    const field = rule.field;
    const operator = rule.operator;
    const value = rule.value;

    const fieldValue = this.getNestedValue(data, field);

    switch (operator) {
      case 'eq':
        return fieldValue === value;
      case 'neq':
        return fieldValue !== value;
      case 'gt':
        return fieldValue > value;
      case 'gte':
        return fieldValue >= value;
      case 'lt':
        return fieldValue < value;
      case 'lte':
        return fieldValue <= value;
      case 'contains':
        return String(fieldValue).includes(String(value));
      case 'not_contains':
        return !String(fieldValue).includes(String(value));
      case 'empty':
        return (
          fieldValue === undefined || fieldValue === null || fieldValue === ''
        );
      case 'not_empty':
        return (
          fieldValue !== undefined && fieldValue !== null && fieldValue !== ''
        );
      default:
        return false;
    }
  }

  private getNestedValue(obj: any, path: string): any {
    if (!path) return obj;
    const keys = path.split('.');
    let result = obj;
    for (const key of keys) {
      if (result === null || result === undefined) return undefined;
      result = result[key];
    }
    return result;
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
