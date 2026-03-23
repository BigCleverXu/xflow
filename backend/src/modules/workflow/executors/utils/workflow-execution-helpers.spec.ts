import { BadRequestException } from '@nestjs/common';
import type {
  NodeExecutionContext,
  NodeExecutor,
} from '@/modules/workflow/executors/node-executor.interface';
import {
  buildNodeMaps,
  checkNodeDependencies,
  executeWithRetry,
  executeWithTimeout,
  prepareStartOutput,
  validateInputVariables,
  validateWorkflowDefinition,
} from './workflow-execution-helpers';

describe('workflow-execution-helpers', () => {
  describe('validateWorkflowDefinition', () => {
    it('成功验证：存在开始和结束节点', () => {
      const nodes = [
        { id: 'node-1', type: 'start-node', text: '开始' },
        { id: 'node-2', type: 'http-node', text: 'HTTP请求' },
        { id: 'node-3', type: 'end-node', text: '结束' },
      ];

      const result = validateWorkflowDefinition(nodes);

      expect(result.startNode).toEqual(nodes[0]);
      expect(result.endNode).toEqual(nodes[2]);
    });

    it('缺少开始节点：抛出 BadRequestException', () => {
      const nodes = [
        { id: 'node-1', type: 'http-node', text: 'HTTP请求' },
        { id: 'node-2', type: 'end-node', text: '结束' },
      ];

      expect(() => validateWorkflowDefinition(nodes)).toThrow(
        BadRequestException,
      );
      expect(() => validateWorkflowDefinition(nodes)).toThrow(
        '工作流缺少开始节点',
      );
    });

    it('缺少结束节点：抛出 BadRequestException', () => {
      const nodes = [
        { id: 'node-1', type: 'start-node', text: '开始' },
        { id: 'node-2', type: 'http-node', text: 'HTTP请求' },
      ];

      expect(() => validateWorkflowDefinition(nodes)).toThrow(
        BadRequestException,
      );
      expect(() => validateWorkflowDefinition(nodes)).toThrow(
        '工作流缺少结束节点',
      );
    });
  });

  describe('validateInputVariables', () => {
    it('所有必填变量已提供', () => {
      const inputVariables = [
        { id: 'var-1', name: 'username', required: true },
        { id: 'var-2', name: 'password', required: true },
        { id: 'var-3', name: 'optional', required: false },
      ];
      const variables = {
        username: 'admin',
        password: 'secret',
      };

      const result = validateInputVariables(inputVariables, variables);

      expect(result).toEqual([]);
    });

    it('部分必填变量缺失', () => {
      const inputVariables = [
        { id: 'var-1', name: 'username', required: true },
        { id: 'var-2', name: 'password', required: true },
        { id: 'var-3', name: 'email', required: true },
      ];
      const variables = {
        username: 'admin',
      };

      const result = validateInputVariables(inputVariables, variables);

      expect(result).toEqual(['password', 'email']);
    });

    it('无必填变量', () => {
      const inputVariables = [
        { id: 'var-1', name: 'optional1', required: false },
        { id: 'var-2', name: 'optional2', required: false },
      ];
      const variables = {};

      const result = validateInputVariables(inputVariables, variables);

      expect(result).toEqual([]);
    });
  });

  describe('prepareStartOutput', () => {
    it('字符串类型转换', () => {
      const inputVariables = [{ id: 'var-1', name: 'message', type: 'string' }];
      const variables = {
        message: 123,
      };

      const result = prepareStartOutput(inputVariables, variables);

      expect(result.message).toBe('123');
      expect(typeof result.message).toBe('string');
    });

    it('数字类型转换', () => {
      const inputVariables = [{ id: 'var-1', name: 'count', type: 'number' }];
      const variables = {
        count: '42',
      };

      const result = prepareStartOutput(inputVariables, variables);

      expect(result.count).toBe(42);
      expect(typeof result.count).toBe('number');
    });

    it('布尔类型转换', () => {
      const inputVariables = [
        { id: 'var-1', name: 'enabled', type: 'boolean' },
        { id: 'var-2', name: 'disabled', type: 'boolean' },
      ];
      const variables = {
        enabled: 'true',
        disabled: 'false',
      };

      const result = prepareStartOutput(inputVariables, variables);

      expect(result.enabled).toBe(true);
      expect(result.disabled).toBe(false);
    });

    it('使用默认值', () => {
      const inputVariables = [
        { id: 'var-1', name: 'timeout', type: 'number', value: 30000 },
        { id: 'var-2', name: 'retries', type: 'number', value: 3 },
      ];
      const variables = {};

      const result = prepareStartOutput(inputVariables, variables);

      expect(result.timeout).toBe(30000);
      expect(result.retries).toBe(3);
    });
  });

  describe('buildNodeMaps', () => {
    it('正确构建所有映射', () => {
      const nodes = [
        { id: 'node-1', type: 'start-node', text: '开始' },
        { id: 'node-2', type: 'http-node', text: { value: 'HTTP请求' } },
        { id: 'node-3', type: 'end-node', text: '结束' },
      ];
      const edges = [
        { id: 'edge-1', sourceNodeId: 'node-1', targetNodeId: 'node-2' },
        { id: 'edge-2', sourceNodeId: 'node-2', targetNodeId: 'node-3' },
      ];

      const result = buildNodeMaps(nodes, edges);

      // 验证 nodeMap
      expect(result.nodeMap.size).toBe(3);
      expect(result.nodeMap.get('node-1')).toEqual(nodes[0]);
      expect(result.nodeMap.get('node-2')).toEqual(nodes[1]);

      // 验证 edgeMap
      expect(result.edgeMap.size).toBe(2);
      expect(result.edgeMap.get('node-1')).toHaveLength(1);
      expect(result.edgeMap.get('node-1')![0]).toEqual(edges[0]);

      // 验证 nodeDependencies
      expect(result.nodeDependencies.size).toBe(2);
      expect(result.nodeDependencies.get('node-2')).toEqual(['node-1']);
      expect(result.nodeDependencies.get('node-3')).toEqual(['node-2']);

      // 验证 nodeIdToTextMap
      expect(result.nodeIdToTextMap['node-1']).toBe('开始');
      expect(result.nodeIdToTextMap['node-2']).toBe('HTTP请求');

      // 验证 totalNodes
      expect(result.totalNodes.size).toBe(3);
    });

    it('空节点数组', () => {
      const nodes: any[] = [];
      const edges: any[] = [];

      const result = buildNodeMaps(nodes, edges);

      expect(result.nodeMap.size).toBe(0);
      expect(result.edgeMap.size).toBe(0);
      expect(result.nodeDependencies.size).toBe(0);
      expect(result.totalNodes.size).toBe(0);
    });

    it('空边数组', () => {
      const nodes = [
        { id: 'node-1', type: 'start-node', text: '开始' },
        { id: 'node-2', type: 'end-node', text: '结束' },
      ];
      const edges: any[] = [];

      const result = buildNodeMaps(nodes, edges);

      expect(result.nodeMap.size).toBe(2);
      expect(result.edgeMap.size).toBe(0);
      expect(result.nodeDependencies.size).toBe(0);
      expect(result.totalNodes.size).toBe(2);
    });
  });

  describe('checkNodeDependencies', () => {
    let nodeMap: Map<string, any>;
    let nodeDependencies: Map<string, string[]>;
    let processedNodes: Set<string>;

    beforeEach(() => {
      nodeMap = new Map([
        ['node-1', { id: 'node-1', type: 'start-node' }],
        ['node-2', { id: 'node-2', type: 'http-node' }],
        ['node-3', { id: 'node-3', type: 'end-node' }],
      ]);
      nodeDependencies = new Map([
        ['node-2', ['node-1']],
        ['node-3', ['node-2']],
      ]);
      processedNodes = new Set();
    });

    it('所有依赖已满足', () => {
      processedNodes.add('node-1');

      const result = checkNodeDependencies(
        'node-2',
        nodeDependencies,
        processedNodes,
        nodeMap,
      );

      expect(result).toBe(true);
    });

    it('部分依赖未满足', () => {
      processedNodes.add('node-1');

      const result = checkNodeDependencies(
        'node-3',
        nodeDependencies,
        processedNodes,
        nodeMap,
      );

      expect(result).toBe(false);
    });

    it('结束节点特殊处理：只需满足一个依赖', () => {
      nodeDependencies.set('node-3', ['node-2', 'node-4']);
      processedNodes.add('node-2');

      const result = checkNodeDependencies(
        'node-3',
        nodeDependencies,
        processedNodes,
        nodeMap,
      );

      expect(result).toBe(true);
    });

    it('延迟节点特殊处理：只需满足一个依赖即可执行', () => {
      nodeMap.set('delay-node', { id: 'delay-node', type: 'delay-node' });
      nodeDependencies.set('delay-node', ['http-node-1', 'http-node-2']);
      processedNodes.add('http-node-1');

      const result = checkNodeDependencies(
        'delay-node',
        nodeDependencies,
        processedNodes,
        nodeMap,
      );

      expect(result).toBe(true);
    });

    it('延迟节点多入口：只有部分依赖满足时应继续等待', () => {
      nodeMap.set('delay-node', { id: 'delay-node', type: 'delay-node' });
      nodeDependencies.set('delay-node', ['http-node-1', 'http-node-2']);
      processedNodes.add('http-node-1');
      processedNodes.add('http-node-2');

      const result = checkNodeDependencies(
        'delay-node',
        nodeDependencies,
        processedNodes,
        nodeMap,
      );

      expect(result).toBe(true);
    });

    it('延迟节点无依赖时应该直接通过', () => {
      nodeMap.set('delay-node', { id: 'delay-node', type: 'delay-node' });
      nodeDependencies.set('delay-node', []);

      const result = checkNodeDependencies(
        'delay-node',
        nodeDependencies,
        processedNodes,
        nodeMap,
      );

      expect(result).toBe(true);
    });
  });

  describe('executeWithRetry', () => {
    it('首次成功：第一次执行成功时应直接返回结果', async () => {
      const executor: NodeExecutor = jest.fn().mockResolvedValue({
        success: true,
        outputData: { result: 'ok' },
        logs: [],
      });
      const context = {} as NodeExecutionContext;

      const result = await executeWithRetry(executor, context, 3, 100);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({ result: 'ok' });
      expect(executor).toHaveBeenCalledTimes(1);
    });

    it('重试后成功：失败后重试成功时应返回结果', async () => {
      const executor: NodeExecutor = jest
        .fn()
        .mockResolvedValueOnce({
          success: false,
          error: '第一次失败',
          outputData: undefined,
          logs: [],
        })
        .mockResolvedValueOnce({
          success: true,
          outputData: { result: 'ok' },
          logs: [],
        });
      const context = {} as NodeExecutionContext;

      const result = await executeWithRetry(executor, context, 2, 10);

      expect(result.success).toBe(true);
      expect(executor).toHaveBeenCalledTimes(2);
    });

    it('所有重试失败：所有重试都失败时应返回失败结果', async () => {
      const executor: NodeExecutor = jest.fn().mockResolvedValue({
        success: false,
        error: '执行失败',
        outputData: undefined,
        logs: [],
      });
      const context = {} as NodeExecutionContext;

      const result = await executeWithRetry(executor, context, 2, 10);

      expect(result.success).toBe(false);
      expect(result.error).toBe('执行失败');
      expect(executor).toHaveBeenCalledTimes(3);
    });

    it('异常处理：执行器抛出异常时应继续重试', async () => {
      const executor: NodeExecutor = jest
        .fn()
        .mockRejectedValueOnce(new Error('网络错误'))
        .mockResolvedValueOnce({ success: true, outputData: {}, logs: [] });
      const context = {} as NodeExecutionContext;

      const result = await executeWithRetry(executor, context, 2, 10);

      expect(result.success).toBe(true);
      expect(executor).toHaveBeenCalledTimes(2);
    });
  });

  describe('executeWithTimeout', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('在超时前完成', async () => {
      const promise = Promise.resolve({ data: 'success' });

      const result = await executeWithTimeout(promise, 1000);

      expect(result).toEqual({ data: 'success' });
    });

    it('超时抛出错误', async () => {
      const slowPromise = new Promise((resolve) => {
        setTimeout(() => resolve({ data: 'late' }), 2000);
      });

      const timeoutPromise = executeWithTimeout(
        slowPromise as Promise<any>,
        1000,
      );

      jest.advanceTimersByTime(1000);

      await expect(timeoutPromise).rejects.toThrow('执行超时 (1000ms)');
    });
  });
});
