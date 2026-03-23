import { BadRequestException } from '@nestjs/common';
import {
  type NodeExecutor,
  type NodeExecutionContext,
  type NodeExecutionResult,
} from '@/modules/workflow/executors/node-executor.interface';

/**
 * 验证工作流定义（检查开始/结束节点是否存在）
 * @param nodes 节点数组
 * @returns { startNode, endNode } 或抛出 BadRequestException
 */
export function validateWorkflowDefinition(nodes: any[]): {
  startNode: any;
  endNode: any;
} {
  const startNode = nodes.find((n: any) => n.type === 'start-node');
  const endNode = nodes.find((n: any) => n.type === 'end-node');

  if (!startNode) {
    throw new BadRequestException('工作流缺少开始节点');
  }

  if (!endNode) {
    throw new BadRequestException('工作流缺少结束节点');
  }

  return { startNode, endNode };
}

/**
 * 验证输入变量（检查必填变量是否提供）
 * @param inputVariables 输入变量定义
 * @param variables 提供的变量值
 * @returns missingRequired 数组或通过验证
 */
export function validateInputVariables(
  inputVariables: any[],
  variables: Record<string, any>,
): string[] {
  const missingRequired: string[] = [];

  for (const variable of inputVariables) {
    if (variable.required) {
      const varName = variable.name || variable.id;
      if (variables[varName] === undefined && variable.value === undefined) {
        missingRequired.push(varName);
      }
    }
  }

  return missingRequired;
}

/**
 * 准备开始节点输出（类型转换）
 * @param inputVariables 输入变量定义
 * @param variables 提供的变量值
 * @returns startOutput 对象
 */
export function prepareStartOutput(
  inputVariables: any[],
  variables: Record<string, any>,
): Record<string, any> {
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

  return startOutput;
}

/**
 * 构建节点映射
 * @param nodes 节点数组
 * @param edges 边数组
 * @returns { nodeMap, edgeMap, nodeDependencies, nodeIdToTextMap, totalNodes }
 */
export function buildNodeMaps(
  nodes: any[],
  edges: any[],
): {
  nodeMap: Map<string, any>;
  edgeMap: Map<string, any[]>;
  nodeDependencies: Map<string, string[]>;
  nodeIdToTextMap: Record<string, string>;
  totalNodes: Set<string>;
} {
  const nodeMap = new Map<string, any>();
  const nodeIdToTextMap: Record<string, string> = {};
  const totalNodes = new Set<string>();

  nodes.forEach((node: any) => {
    nodeMap.set(node.id, node);
    totalNodes.add(node.id);
    const text = node.text;
    nodeIdToTextMap[node.id] =
      typeof text === 'string' ? text : text?.value || '';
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

  return { nodeMap, edgeMap, nodeDependencies, nodeIdToTextMap, totalNodes };
}

/**
 * 检查节点依赖是否满足
 * @param nodeId 节点ID
 * @param nodeDependencies 节点依赖映射
 * @param processedNodes 已处理节点集合
 * @param nodeMap 节点映射
 * @returns boolean
 */
export function checkNodeDependencies(
  nodeId: string,
  nodeDependencies: Map<string, string[]>,
  processedNodes: Set<string>,
  nodeMap: Map<string, any>,
): boolean {
  const deps = nodeDependencies.get(nodeId) || [];
  const node = nodeMap.get(nodeId);
  const isEndNode = node?.type === 'end-node';
  const isDelayNode = node?.type === 'delay-node';

  if (isEndNode || isDelayNode) {
    if (deps.length === 0) return true;
    return deps.some((depId) => processedNodes.has(depId));
  }
  return deps.every((depId) => processedNodes.has(depId));
}

/**
 * 带重试的执行逻辑
 * @param executor 节点执行器
 * @param context 执行上下文
 * @param retries 重试次数
 * @param retryDelay 重试延迟（毫秒）
 * @returns NodeExecutionResult
 */
export async function executeWithRetry(
  executor: NodeExecutor,
  context: NodeExecutionContext,
  retries: number,
  retryDelay: number,
): Promise<NodeExecutionResult> {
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
}

/**
 * 带超时的执行逻辑
 * @param promise Promise 对象
 * @param timeoutMs 超时时间（毫秒）
 * @returns Promise<T>
 */
export async function executeWithTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(
        () => reject(new Error(`执行超时 (${timeoutMs}ms)`)),
        timeoutMs,
      ),
    ),
  ]);
}

/**
 * 获取节点文本
 * @param node 节点对象
 * @returns 节点文本
 */
export function getNodeText(node: any): string {
  if (!node) return '';
  const text = node.text;
  return typeof text === 'string' ? text : text?.value || '';
}
