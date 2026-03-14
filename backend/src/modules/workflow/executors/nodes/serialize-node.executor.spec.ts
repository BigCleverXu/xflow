import { executeSerializeNode } from './serialize-node.executor';
import type { NodeExecutionContext } from '@/modules/workflow/executors/node-executor.interface';

describe('executeSerializeNode', () => {
  const createMockContext = (
    properties: Record<string, any> = {},
    outputCache: Map<string, any> = new Map(),
    inputData: any = {},
  ): NodeExecutionContext => ({
    nodeId: 'test-serialize-node',
    nodeType: 'serialize-node',
    nodeText: '序列化',
    properties,
    inputData,
    outputCache,
  });

  describe('基本数据类型序列化', () => {
    it('应该正确序列化字符串', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: 'hello world',
        },
      });

      const result = await executeSerializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.outputData).toBe('hello world');
    });

    it('应该正确序列化数字', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: 12345,
        },
      });

      const result = await executeSerializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.outputData).toBe('12345');
    });

    it('应该正确序列化布尔值 true', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: true,
        },
      });

      const result = await executeSerializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.outputData).toBe('true');
    });

    it('应该正确序列化布尔值 false', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: false,
        },
      });

      const result = await executeSerializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.outputData).toBe('false');
    });

    it('应该正确序列化 null', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: null,
        },
      });

      const result = await executeSerializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.outputData).toBe('null');
    });

    it('应该正确序列化 undefined', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: undefined,
        },
      });

      const result = await executeSerializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.outputData).toBe('undefined');
    });
  });

  describe('复杂数据类型序列化', () => {
    it('应该正确序列化简单对象', async () => {
      const obj = { name: 'test', value: 123 };
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: obj,
        },
      });

      const result = await executeSerializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.outputData).toContain('"name": "test"');
      expect(result.outputData.outputData).toContain('"value": 123');
    });

    it('应该正确序列化嵌套对象', async () => {
      const obj = { user: { name: 'John', age: 30 } };
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: obj,
        },
      });

      const result = await executeSerializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.outputData).toContain('"user"');
      expect(result.outputData.outputData).toContain('"John"');
    });

    it('应该正确序列化简单数组', async () => {
      const arr = [1, 2, 3, 4, 5];
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: arr,
        },
      });

      const result = await executeSerializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.outputData).toContain('1');
      expect(result.outputData.outputData).toContain('2');
      expect(result.outputData.outputData).toContain('3');
      expect(result.outputData.outputData).toContain('4');
      expect(result.outputData.outputData).toContain('5');
    });

    it('应该正确序列化对象数组', async () => {
      const arr = [
        { id: 1, name: 'a' },
        { id: 2, name: 'b' },
      ];
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: arr,
        },
      });

      const result = await executeSerializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.outputData).toContain('"id": 1');
      expect(result.outputData.outputData).toContain('"name": "a"');
    });
  });

  describe('异常数据处理', () => {
    it('应该正确处理循环引用', async () => {
      const obj: any = { name: 'test' };
      obj.self = obj;
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: obj,
        },
      });

      const result = await executeSerializeNode(context);

      expect(result.success).toBe(false);
      expect(result.error).toContain('循环引用');
    });
  });

  describe('节点属性选择模式', () => {
    it('应该正确从上游节点获取数据', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('upstream-node', { data: 'from upstream' });

      const context = createMockContext(
        {
          inputValue: {
            valueType: 'node',
            sourceNodeId: 'upstream-node',
          },
        },
        outputCache,
      );

      const result = await executeSerializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.outputData).toContain('from upstream');
    });

    it('应该正确获取嵌套属性', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('upstream-node', { user: { name: 'John' } });

      const context = createMockContext(
        {
          inputValue: {
            valueType: 'node',
            sourceNodeId: 'upstream-node',
            sourceFieldPath: 'user.name',
          },
        },
        outputCache,
      );

      const result = await executeSerializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.outputData).toBe('John');
    });

    it('应该在节点不存在时返回错误', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'node',
          sourceNodeId: 'non-existent-node',
        },
      });

      const result = await executeSerializeNode(context);

      expect(result.success).toBe(false);
      expect(result.error).toContain('无法获取节点');
    });
  });

  describe('使用输入数据', () => {
    it('当未指定固定值和源节点时应使用 inputData', async () => {
      const context = createMockContext(
        {
          inputValue: {
            valueType: 'node',
          },
        },
        new Map(),
        { message: 'hello' },
      );

      const result = await executeSerializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.outputData).toContain('hello');
    });
  });

  describe('边界情况', () => {
    it('应该正确处理空对象', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: {},
        },
      });

      const result = await executeSerializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.outputData).toBe('{}');
    });

    it('应该正确处理空数组', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: [],
        },
      });

      const result = await executeSerializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.outputData).toBe('[]');
    });

    it('应该正确处理空字符串', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '',
        },
      });

      const result = await executeSerializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.outputData).toBe('');
    });

    it('应该正确处理数字 0', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: 0,
        },
      });

      const result = await executeSerializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.outputData).toBe('0');
    });

    it('应该正确处理 inputValue 为 undefined 时使用 inputData', async () => {
      const context = createMockContext({});

      const result = await executeSerializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.outputData).toBe('{}');
    });
  });

  describe('日志记录', () => {
    it('应该记录成功的序列化日志', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: 'test',
        },
      });

      const result = await executeSerializeNode(context);

      expect(result.logs).toBeDefined();
      expect(result.logs.length).toBeGreaterThan(0);
    });

    it('应该记录失败的错误日志', async () => {
      const obj: any = { name: 'test' };
      obj.self = obj;
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: obj,
        },
      });

      const result = await executeSerializeNode(context);

      expect(result.success).toBe(false);
      expect(result.logs).toBeDefined();
    });
  });
});
