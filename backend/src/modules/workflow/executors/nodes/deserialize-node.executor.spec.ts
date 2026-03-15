import { executeDeserializeNode } from './deserialize-node.executor';
import type { NodeExecutionContext } from '@/modules/workflow/executors/node-executor.interface';

describe('executeDeserializeNode', () => {
  const createMockContext = (
    properties: Record<string, any> = {},
    outputCache: Map<string, any> = new Map(),
    inputData: any = {},
  ): NodeExecutionContext => ({
    nodeId: 'test-deserialize-node',
    nodeType: 'deserialize-node',
    nodeText: '反序列化',
    properties,
    inputData,
    outputCache,
  });

  describe('JSON 对象反序列化', () => {
    it('应该正确反序列化简单 JSON 对象', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '{"name": "test", "value": 123}',
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: {
          name: 'test',
          value: 123,
        },
      });
    });

    it('应该正确反序列化嵌套 JSON 对象', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '{"user": {"name": "John", "age": 30}}',
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: {
          user: { name: 'John', age: 30 },
        },
      });
    });

    it('应该正确处理包含特殊字符的 JSON', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '{"text": "Hello \\"World\\"\\nNew line\\tTab"}',
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: {
          text: 'Hello "World"\nNew line\tTab',
        },
      });
    });
  });

  describe('JSON 数组反序列化', () => {
    it('应该正确反序列化简单数组', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '[1, 2, 3, 4, 5]',
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: [1, 2, 3, 4, 5],
      });
    });

    it('应该正确反序列化对象数组', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '[{"id": 1, "name": "a"}, {"id": 2, "name": "b"}]',
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: [
          { id: 1, name: 'a' },
          { id: 2, name: 'b' },
        ],
      });
    });

    it('应该正确反序列化嵌套数组', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '[[1, 2], [3, 4], [5, 6]]',
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: [
          [1, 2],
          [3, 4],
          [5, 6],
        ],
      });
    });
  });

  describe('基本类型转换', () => {
    it('应该正确处理 string 类型（直接返回）', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: 'hello world',
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: 'hello world',
      });
    });

    it('应该正确转换 number 类型', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '12345',
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: 12345,
      });
      expect(typeof result.outputData.outputData).toBe('number');
    });

    it('应该正确转换 boolean 类型 true', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: 'true',
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: true,
      });
      expect(typeof result.outputData.outputData).toBe('boolean');
    });

    it('应该正确转换 boolean 类型 false', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: 'false',
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: false,
      });
      expect(typeof result.outputData.outputData).toBe('boolean');
    });

    it('应该正确处理带空格的字符串 trim', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '  hello world  ',
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: 'hello world',
      });
    });
  });

  describe('错误处理', () => {
    it('应该正确处理无效 JSON 格式错误', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '{"name": "test", invalid}',
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(false);
      expect(result.error).toContain('JSON 格式错误');
    });

    it('应该正确处理不完整的 JSON 数据', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '{"name": "test",}',
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(false);
      expect(result.error).toContain('JSON');
    });

    it('应该正确处理类型不匹配错误', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '[1, 2, 3]',
        },
        outputTypeConfig: {
          properties: [{ id: 'prop1', name: 'outputData', type: 'object' }],
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(false);
      expect(result.error).toContain('类型不匹配');
      expect(result.error).toContain('期望对象类型');
    });

    it('应该正确处理期望数组但得到对象的情况', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '{"name": "test"}',
        },
        outputTypeConfig: {
          properties: [{ id: 'prop1', name: 'outputData', type: 'array' }],
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(false);
      expect(result.error).toContain('类型不匹配');
      expect(result.error).toContain('期望数组类型');
    });

    it('应该正确处理空值', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: null,
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(false);
      expect(result.error).toContain('输入数据无效');
    });

    it('应该正确处理 undefined', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: undefined,
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(false);
      expect(result.error).toContain('输入数据无效');
    });

    it('错误提示信息应包含修复建议', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '{name: "test"}',
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(false);
      expect(result.error).toContain('建议');
    });

    it('应该正确处理使用单引号的 JSON', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: "{'name': 'test'}",
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(false);
      expect(result.error).toContain('JSON 格式错误');
    });
  });

  describe('输入模式测试', () => {
    it('应该正确处理固定值输入模式', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '{"key": "value"}',
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: { key: 'value' },
      });
    });

    it('应该正确处理节点属性选择模式', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('upstream-node', '{"name": "John"}');

      const context = createMockContext(
        {
          inputValue: {
            valueType: 'node',
            sourceNodeId: 'upstream-node',
          },
        },
        outputCache,
      );

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: { name: 'John' },
      });
    });

    it('应该正确获取嵌套属性', async () => {
      const outputCache = new Map<string, any>();
      outputCache.set('upstream-node', {
        data: { json: '{"nested": "value"}' },
      });

      const context = createMockContext(
        {
          inputValue: {
            valueType: 'node',
            sourceNodeId: 'upstream-node',
            sourceFieldPath: 'data.json',
          },
        },
        outputCache,
      );

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: { nested: 'value' },
      });
    });

    it('应该在节点不存在时返回错误', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'node',
          sourceNodeId: 'non-existent-node',
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(false);
      expect(result.error).toContain('无法获取节点');
    });

    it('当未指定固定值和源节点时应使用 inputData', async () => {
      const context = createMockContext(
        {
          inputValue: {
            valueType: 'node',
          },
        },
        new Map(),
        '{"fromInput": "data"}',
      );

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: { fromInput: 'data' },
      });
    });
  });

  describe('目标类型验证', () => {
    it('应该正确验证 string 目标类型', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: 'hello',
        },
        outputTypeConfig: {
          properties: [{ id: 'prop1', name: 'outputData', type: 'string' }],
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: 'hello',
      });
    });

    it('应该正确验证 number 目标类型', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '42',
        },
        outputTypeConfig: {
          properties: [{ id: 'prop1', name: 'outputData', type: 'number' }],
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: 42,
      });
    });

    it('应该正确验证 boolean 目标类型', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: 'true',
        },
        outputTypeConfig: {
          properties: [{ id: 'prop1', name: 'outputData', type: 'boolean' }],
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: true,
      });
    });

    it('应该正确验证 object 目标类型', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '{"key": "value"}',
        },
        outputTypeConfig: {
          properties: [{ id: 'prop1', name: 'outputData', type: 'object' }],
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: { key: 'value' },
      });
    });

    it('应该正确验证 array 目标类型', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '[1, 2, 3]',
        },
        outputTypeConfig: {
          properties: [{ id: 'prop1', name: 'outputData', type: 'array' }],
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: [1, 2, 3],
      });
    });

    it('auto 类型应该接受任何有效类型', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '{"any": "type"}',
        },
        outputTypeConfig: {
          properties: [{ id: 'prop1', name: 'outputData', type: 'auto' }],
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
    });
  });

  describe('边界情况', () => {
    it('应该正确处理空对象', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '{}',
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: {},
      });
    });

    it('应该正确处理空数组', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '[]',
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: [],
      });
    });

    it('应该正确处理空字符串', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '',
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: '',
      });
    });

    it('应该正确处理数字 0', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '0',
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: 0,
      });
    });

    it('应该正确处理负数', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '-123',
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: -123,
      });
    });

    it('应该正确处理浮点数', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '3.14159',
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: 3.14159,
      });
    });

    it('应该正确处理 inputValue 为 undefined 时使用 inputData', async () => {
      const context = createMockContext({});

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: {},
      });
    });

    it('应该正确处理非字符串输入（直接返回）', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: { already: 'an object' },
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: { already: 'an object' },
      });
    });

    it('应该正确处理数字输入', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: 123,
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: 123,
      });
    });

    it('应该正确处理布尔值输入', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: true,
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({
        outputData: true,
      });
    });
  });

  describe('日志记录', () => {
    it('应该记录成功的反序列化日志', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '{"test": "data"}',
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.logs).toBeDefined();
      expect(result.logs.length).toBeGreaterThan(0);
    });

    it('应该记录失败的错误日志', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '{invalid json}',
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(false);
      expect(result.logs).toBeDefined();
    });

    it('应该记录类型转换日志', async () => {
      const context = createMockContext({
        inputValue: {
          valueType: 'fixed',
          fixedValue: '123',
        },
      });

      const result = await executeDeserializeNode(context);

      expect(result.success).toBe(true);
      expect(result.logs).toBeDefined();
    });
  });
});
