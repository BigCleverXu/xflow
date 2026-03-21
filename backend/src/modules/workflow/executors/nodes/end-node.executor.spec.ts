import { executeEndNode } from './end-node.executor';
import type { NodeExecutionContext } from '@/modules/workflow/executors/node-executor.interface';

describe('executeEndNode', () => {
  const createMockContext = (
    properties: Record<string, any> = {},
    inputData: any = {},
    outputCache: Map<string, any> = new Map(),
    nodeIdToTextMap: Record<string, string> = {},
  ): NodeExecutionContext => ({
    nodeId: 'test-end-node',
    nodeType: 'end-node',
    nodeText: '测试结束节点',
    properties,
    inputData,
    outputCache,
    nodeIdToTextMap,
  });

  describe('字符串类型转换', () => {
    it('应该将对象转换为JSON字符串', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('http-node-1', {
        status: 200,
        data: {
          userId: 1,
          id: 1,
          title: 'delectus aut autem',
          completed: false,
        },
      });

      const context = createMockContext(
        {
          outputVariables: [
            {
              id: 'var-1',
              name: 'data',
              type: 'string',
              sourceNodeId: 'http-node-1',
              sourceFieldPath: 'data',
            },
          ],
        },
        {},
        outputCache,
      );

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toBeDefined();
      expect(result.outputData.data).toBe(
        '{"userId":1,"id":1,"title":"delectus aut autem","completed":false}',
      );
    });

    it('应该将数组转换为JSON字符串', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('http-node-1', {
        status: 200,
        data: [1, 2, 3],
      });

      const context = createMockContext(
        {
          outputVariables: [
            {
              id: 'var-1',
              name: 'data',
              type: 'string',
              sourceNodeId: 'http-node-1',
              sourceFieldPath: 'data',
            },
          ],
        },
        {},
        outputCache,
      );

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.data).toBe('[1,2,3]');
    });

    it('应该将嵌套对象转换为JSON字符串', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('http-node-1', {
        data: {
          user: { name: 'test', age: 25 },
          items: [{ id: 1 }, { id: 2 }],
        },
      });

      const context = createMockContext(
        {
          outputVariables: [
            {
              id: 'var-1',
              name: 'data',
              type: 'string',
              sourceNodeId: 'http-node-1',
              sourceFieldPath: 'data',
            },
          ],
        },
        {},
        outputCache,
      );

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.data).toBe(
        '{"user":{"name":"test","age":25},"items":[{"id":1},{"id":2}]}',
      );
    });

    it('应该正确转换数字为字符串', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('node-1', { value: 123 });

      const context = createMockContext(
        {
          outputVariables: [
            {
              id: 'var-1',
              name: 'value',
              type: 'string',
              sourceNodeId: 'node-1',
              sourceFieldPath: 'value',
            },
          ],
        },
        {},
        outputCache,
      );

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.value).toBe('123');
    });

    it('应该正确转换布尔值为字符串', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('node-1', { flag: true });

      const context = createMockContext(
        {
          outputVariables: [
            {
              id: 'var-1',
              name: 'flag',
              type: 'string',
              sourceNodeId: 'node-1',
              sourceFieldPath: 'flag',
            },
          ],
        },
        {},
        outputCache,
      );

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.flag).toBe('true');
    });

    it('应该正确处理null值', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('node-1', { value: null });

      const context = createMockContext(
        {
          outputVariables: [
            {
              id: 'var-1',
              name: 'value',
              type: 'string',
              sourceNodeId: 'node-1',
              sourceFieldPath: 'value',
            },
          ],
        },
        {},
        outputCache,
      );

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.value).toBeNull();
    });

    it('应该正确处理undefined值', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('node-1', { value: undefined });

      const context = createMockContext(
        {
          outputVariables: [
            {
              id: 'var-1',
              name: 'value',
              type: 'string',
              sourceNodeId: 'node-1',
              sourceFieldPath: 'value',
            },
          ],
        },
        {},
        outputCache,
      );

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.value).toBeUndefined();
    });
  });

  describe('其他类型转换', () => {
    it('应该正确保持对象类型不变', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('node-1', {
        data: { userId: 1, id: 1 },
      });

      const context = createMockContext(
        {
          outputVariables: [
            {
              id: 'var-1',
              name: 'data',
              type: 'object',
              sourceNodeId: 'node-1',
              sourceFieldPath: 'data',
            },
          ],
        },
        {},
        outputCache,
      );

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.data).toEqual({ userId: 1, id: 1 });
    });

    it('应该正确保持数组类型不变', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('node-1', {
        items: [1, 2, 3],
      });

      const context = createMockContext(
        {
          outputVariables: [
            {
              id: 'var-1',
              name: 'items',
              type: 'array',
              sourceNodeId: 'node-1',
              sourceFieldPath: 'items',
            },
          ],
        },
        {},
        outputCache,
      );

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.items).toEqual([1, 2, 3]);
    });
  });

  describe('无输出变量定义', () => {
    it('应该返回空对象而非输入数据', async () => {
      const inputData = { message: 'hello', count: 42 };
      const context = createMockContext({}, inputData);

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({});
    });

    it('当outputVariables为undefined时应返回空对象', async () => {
      const inputData = { status: 200, data: { userId: 1 } };
      const context = createMockContext(
        { outputVariables: undefined },
        inputData,
      );

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({});
    });

    it('当outputVariables为空数组时应返回空对象', async () => {
      const inputData = { status: 200, data: { userId: 1 } };
      const context = createMockContext({ outputVariables: [] }, inputData);

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({});
    });

    it('无输出变量时inputData字段应为空对象', async () => {
      const inputData = { message: 'hello', count: 42 };
      const context = createMockContext({}, inputData);

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.inputData).toEqual({});
    });

    it('outputVariables为空数组时inputData字段应为空对象', async () => {
      const inputData = { status: 200, data: { userId: 1 } };
      const context = createMockContext({ outputVariables: [] }, inputData);

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.inputData).toEqual({});
    });
  });

  describe('固定值输出', () => {
    it('应该正确处理固定字符串值', async () => {
      const context = createMockContext({
        outputVariables: [
          {
            id: 'var-1',
            name: 'message',
            type: 'string',
            isFixedValue: true,
            fixedValue: 'Hello World',
          },
        ],
      });

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.message).toBe('Hello World');
    });

    it('应该正确处理固定数字值', async () => {
      const context = createMockContext({
        outputVariables: [
          {
            id: 'var-1',
            name: 'count',
            type: 'number',
            isFixedValue: true,
            fixedValue: '42',
          },
        ],
      });

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.count).toBe(42);
    });

    it('有输出变量时inputData字段应记录上游节点数据', async () => {
      const inputData = { status: 200, data: { userId: 1 } };
      const context = createMockContext(
        {
          outputVariables: [
            {
              id: 'var-1',
              name: 'result',
              type: 'object',
              sourceFieldPath: 'data',
            },
          ],
        },
        inputData,
      );

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.inputData).toEqual({ result: { userId: 1 } });
    });

    it('引用上游节点数据的输出变量时inputData应记录上游节点数据', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('http-node-1', { status: 200, data: { userId: 1 } });

      const inputData = { previous: 'data' };
      const context = createMockContext(
        {
          outputVariables: [
            {
              id: 'var-1',
              name: 'result',
              type: 'object',
              sourceNodeId: 'http-node-1',
              sourceFieldPath: 'data',
            },
          ],
        },
        inputData,
        outputCache,
        { 'http-node-1': 'HTTP请求' },
      );

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.inputData).toEqual({ 'HTTP请求.result': { userId: 1 } });
    });

    it('仅固定值输出变量时inputData字段应为空对象', async () => {
      const inputData = { status: 200, data: { userId: 1 } };
      const context = createMockContext(
        {
          outputVariables: [
            {
              id: 'var-1',
              name: 'message',
              type: 'string',
              isFixedValue: true,
              fixedValue: 'Hello World',
            },
          ],
        },
        inputData,
      );

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.inputData).toEqual({});
    });

    it('混合固定值和引用输出变量时inputData应记录上游节点数据', async () => {
      const inputData = { status: 200, data: { userId: 1 } };
      const context = createMockContext(
        {
          outputVariables: [
            {
              id: 'var-1',
              name: 'message',
              type: 'string',
              isFixedValue: true,
              fixedValue: 'Hello World',
            },
            {
              id: 'var-2',
              name: 'result',
              type: 'object',
              sourceFieldPath: 'data',
            },
          ],
        },
        inputData,
      );

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.inputData).toEqual({ result: { userId: 1 } });
    });
  });

  describe('执行日志记录', () => {
    it('无输出参数定义时日志的inputData应为空对象', async () => {
      const inputData = { status: 200, data: { userId: 1 } };
      let loggedDetails: any = null;

      const context: NodeExecutionContext = {
        nodeId: 'test-end-node',
        nodeType: 'end-node',
        nodeText: '测试结束节点',
        properties: {},
        inputData,
        outputCache: new Map(),
        nodeIdToTextMap: {},
        logExecution: async (_level, _message, details, _duration) => {
          loggedDetails = details;
        },
      };

      await executeEndNode(context);

      expect(loggedDetails).not.toBeNull();
      expect(loggedDetails.inputData).toEqual({});
      expect(loggedDetails.outputData).toEqual({});
    });

    it('outputVariables为空数组时日志的inputData应为空对象', async () => {
      const inputData = { status: 200, data: { userId: 1 } };
      let loggedDetails: any = null;

      const context: NodeExecutionContext = {
        nodeId: 'test-end-node',
        nodeType: 'end-node',
        nodeText: '测试结束节点',
        properties: { outputVariables: [] },
        inputData,
        outputCache: new Map(),
        nodeIdToTextMap: {},
        logExecution: async (_level, _message, details, _duration) => {
          loggedDetails = details;
        },
      };

      await executeEndNode(context);

      expect(loggedDetails).not.toBeNull();
      expect(loggedDetails.inputData).toEqual({});
      expect(loggedDetails.outputData).toEqual({});
    });

    it('有输出参数定义时日志的inputData应正常记录', async () => {
      const inputData = { status: 200, data: { userId: 1 } };
      let loggedDetails: any = null;

      const context: NodeExecutionContext = {
        nodeId: 'test-end-node',
        nodeType: 'end-node',
        nodeText: '测试结束节点',
        properties: {
          outputVariables: [
            {
              id: 'var-1',
              name: 'result',
              type: 'object',
              sourceFieldPath: 'data',
            },
          ],
        },
        inputData,
        outputCache: new Map(),
        nodeIdToTextMap: {},
        logExecution: async (_level, _message, details, _duration) => {
          loggedDetails = details;
        },
      };

      await executeEndNode(context);

      expect(loggedDetails).not.toBeNull();
      expect(loggedDetails.inputData).toEqual({ result: { userId: 1 } });
      expect(loggedDetails.outputData).toEqual({ result: { userId: 1 } });
    });
  });

  describe('inputData格式化', () => {
    it('引用上游节点特定字段时inputData格式正确', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('http-node-1', {
        status: 200,
        data: { userId: 1, name: 'test' },
      });

      const context = createMockContext(
        {
          outputVariables: [
            {
              id: 'var-1',
              name: 'd',
              type: 'object',
              sourceNodeId: 'http-node-1',
              sourceFieldPath: 'data',
            },
          ],
        },
        {},
        outputCache,
        { 'http-node-1': 'http请求节点' },
      );

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.inputData).toEqual({
        'http请求节点.d': { userId: 1, name: 'test' },
      });
    });

    it('引用多个上游节点时inputData应包含所有引用', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('http-node-1', { status: 200, data: { id: 1 } });
      outputCache.set('http-node-2', { status: 200, data: { name: 'test' } });

      const context = createMockContext(
        {
          outputVariables: [
            {
              id: 'var-1',
              name: 'id',
              type: 'number',
              sourceNodeId: 'http-node-1',
              sourceFieldPath: 'data.id',
            },
            {
              id: 'var-2',
              name: 'name',
              type: 'string',
              sourceNodeId: 'http-node-2',
              sourceFieldPath: 'data.name',
            },
          ],
        },
        {},
        outputCache,
        { 'http-node-1': 'HTTP请求1', 'http-node-2': 'HTTP请求2' },
      );

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.inputData).toEqual({
        'HTTP请求1.id': 1,
        'HTTP请求2.name': 'test',
      });
    });

    it('无nodeIdToTextMap时使用nodeId作为名称', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('http-node-1', { status: 200, data: { userId: 1 } });

      const context = createMockContext(
        {
          outputVariables: [
            {
              id: 'var-1',
              name: 'result',
              type: 'object',
              sourceNodeId: 'http-node-1',
              sourceFieldPath: 'data',
            },
          ],
        },
        {},
        outputCache,
        {},
      );

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.inputData).toEqual({
        'http-node-1.result': { userId: 1 },
      });
    });
  });

  describe('嵌套变量结构（Children）', () => {
    it('子属性引用上游节点特定属性时应返回正确格式', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('http-node-1', {
        status: 200,
        data: { id: 1, name: 'test', value: 100 },
      });

      const context = createMockContext(
        {
          outputVariables: [
            {
              id: 'var-a',
              name: 'a',
              type: 'object',
              children: [
                {
                  id: 'var-a-id',
                  name: 'id',
                  type: 'number',
                  sourceNodeId: 'http-node-1',
                  sourceFieldPath: 'data.id',
                },
              ],
            },
          ],
        },
        {},
        outputCache,
        { 'http-node-1': 'HTTP请求节点' },
      );

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({ a: { id: 1 } });
    });

    it('多个子属性各自引用不同上游节点属性', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('http-node-1', { status: 200, data: { id: 1 } });
      outputCache.set('http-node-2', { status: 200, data: { name: 'test' } });

      const context = createMockContext(
        {
          outputVariables: [
            {
              id: 'var-a',
              name: 'a',
              type: 'object',
              children: [
                {
                  id: 'var-a-id',
                  name: 'id',
                  type: 'number',
                  sourceNodeId: 'http-node-1',
                  sourceFieldPath: 'data.id',
                },
                {
                  id: 'var-a-name',
                  name: 'name',
                  type: 'string',
                  sourceNodeId: 'http-node-2',
                  sourceFieldPath: 'data.name',
                },
              ],
            },
          ],
        },
        {},
        outputCache,
        { 'http-node-1': 'HTTP请求1', 'http-node-2': 'HTTP请求2' },
      );

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({ a: { id: 1, name: 'test' } });
    });

    it('子属性使用固定值时应使用固定值', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('http-node-1', { status: 200, data: { id: 1 } });

      const context = createMockContext(
        {
          outputVariables: [
            {
              id: 'var-a',
              name: 'a',
              type: 'object',
              children: [
                {
                  id: 'var-a-id',
                  name: 'id',
                  type: 'number',
                  isFixedValue: true,
                  fixedValue: '42',
                },
              ],
            },
          ],
        },
        {},
        outputCache,
      );

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({ a: { id: 42 } });
    });

    it('嵌套子属性应正确递归处理', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('http-node-1', {
        status: 200,
        data: { user: { id: 1, name: 'test' } },
      });

      const context = createMockContext(
        {
          outputVariables: [
            {
              id: 'var-a',
              name: 'a',
              type: 'object',
              children: [
                {
                  id: 'var-a-user',
                  name: 'user',
                  type: 'object',
                  children: [
                    {
                      id: 'var-a-user-id',
                      name: 'id',
                      type: 'number',
                      sourceNodeId: 'http-node-1',
                      sourceFieldPath: 'data.user.id',
                    },
                  ],
                },
              ],
            },
          ],
        },
        {},
        outputCache,
        { 'http-node-1': 'HTTP请求节点' },
      );

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({ a: { user: { id: 1 } } });
    });

    it('混合嵌套变量和顶层变量时应正确处理', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('http-node-1', { status: 200, data: { id: 1 } });

      const context = createMockContext(
        {
          outputVariables: [
            {
              id: 'var-1',
              name: 'topVar',
              type: 'number',
              sourceNodeId: 'http-node-1',
              sourceFieldPath: 'status',
            },
            {
              id: 'var-a',
              name: 'a',
              type: 'object',
              children: [
                {
                  id: 'var-a-id',
                  name: 'id',
                  type: 'number',
                  sourceNodeId: 'http-node-1',
                  sourceFieldPath: 'data.id',
                },
              ],
            },
          ],
        },
        {},
        outputCache,
        { 'http-node-1': 'HTTP请求节点' },
      );

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({ topVar: 200, a: { id: 1 } });
    });

    it('子属性引用输入数据而非上游节点时应正确处理', async () => {
      const inputData = { status: 200, data: { id: 1 } };

      const context = createMockContext(
        {
          outputVariables: [
            {
              id: 'var-a',
              name: 'a',
              type: 'object',
              children: [
                {
                  id: 'var-a-id',
                  name: 'id',
                  type: 'number',
                  sourceFieldPath: 'data.id',
                },
              ],
            },
          ],
        },
        inputData,
      );

      const result = await executeEndNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({ a: { id: 1 } });
    });
  });
});
