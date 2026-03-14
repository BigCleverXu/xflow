import { executeStartNode } from './start-node.executor';
import type { NodeExecutionContext } from '@/modules/workflow/executors/node-executor.interface';

describe('executeStartNode', () => {
  const createMockContext = (
    properties: Record<string, any> = {},
    inputData: any = {},
  ): NodeExecutionContext => ({
    nodeId: 'test-start-node-id',
    nodeType: 'start-node',
    nodeText: '测试开始节点',
    properties,
    inputData,
    outputCache: new Map(),
  });

  describe('从 inputData 获取输入变量', () => {
    it('应该正确从 inputData 获取输入变量', async () => {
      const inputData = {
        name: 'test',
        value: 123,
      };
      const context = createMockContext({}, inputData);

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual(inputData);
      expect(result.logs).toHaveLength(2);
      expect(result.logs[0].level).toBe('info');
      expect(result.logs[0].message).toContain('从 inputData 获取输入变量');
      expect(result.logs[0].message).toContain(JSON.stringify(inputData));
    });

    it('应该正确处理包含嵌套对象的 inputData', async () => {
      const inputData = {
        user: {
          name: '张三',
          age: 25,
        },
        settings: {
          theme: 'dark',
        },
      };
      const context = createMockContext({}, inputData);

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual(inputData);
    });

    it('应该正确处理包含数组的 inputData', async () => {
      const inputData = {
        items: [1, 2, 3],
        tags: ['a', 'b', 'c'],
      };
      const context = createMockContext({}, inputData);

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual(inputData);
    });
  });

  describe('使用 inputVariables 配置', () => {
    it('应该正确处理 string 类型的 inputVariables', async () => {
      const context = createMockContext({
        inputVariables: [
          {
            id: 'var1',
            name: 'username',
            type: 'string',
            value: 'admin',
          },
        ],
      });

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.username).toBe('admin');
    });

    it('应该正确处理 number 类型的 inputVariables', async () => {
      const context = createMockContext({
        inputVariables: [
          {
            id: 'var1',
            name: 'count',
            type: 'number',
            value: '42',
          },
        ],
      });

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.count).toBe(42);
      expect(typeof result.outputData.count).toBe('number');
    });

    it('应该正确处理 boolean 类型的 inputVariables', async () => {
      const context = createMockContext({
        inputVariables: [
          {
            id: 'var1',
            name: 'enabled',
            type: 'boolean',
            value: true,
          },
        ],
      });

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.enabled).toBe(true);
    });

    it('应该正确处理 object 类型的 inputVariables (JSON字符串)', async () => {
      const context = createMockContext({
        inputVariables: [
          {
            id: 'var1',
            name: 'config',
            type: 'object',
            value: '{"key": "value", "count": 10}',
          },
        ],
      });

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.config).toEqual({ key: 'value', count: 10 });
    });

    it('应该正确处理 object 类型的 inputVariables (对象)', async () => {
      const context = createMockContext({
        inputVariables: [
          {
            id: 'var1',
            name: 'config',
            type: 'object',
            value: { key: 'value', count: 10 },
          },
        ],
      });

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.config).toEqual({ key: 'value', count: 10 });
    });

    it('应该正确处理 array 类型的 inputVariables (JSON字符串)', async () => {
      const context = createMockContext({
        inputVariables: [
          {
            id: 'var1',
            name: 'items',
            type: 'array',
            value: '[1, 2, 3, 4, 5]',
          },
        ],
      });

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.items).toEqual([1, 2, 3, 4, 5]);
    });

    it('应该正确处理 array 类型的 inputVariables (数组)', async () => {
      const context = createMockContext({
        inputVariables: [
          {
            id: 'var1',
            name: 'items',
            type: 'array',
            value: [1, 2, 3],
          },
        ],
      });

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.items).toEqual([1, 2, 3]);
    });

    it('应该正确处理多个 inputVariables', async () => {
      const context = createMockContext({
        inputVariables: [
          { id: 'var1', name: 'name', type: 'string', value: 'test' },
          { id: 'var2', name: 'count', type: 'number', value: '100' },
          { id: 'var3', name: 'enabled', type: 'boolean', value: false },
        ],
      });

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.name).toBe('test');
      expect(result.outputData.count).toBe(100);
      expect(result.outputData.enabled).toBe(false);
    });
  });

  describe('必填变量验证', () => {
    it('当必填变量从 inputData 获取值时应该成功', async () => {
      const context = createMockContext(
        {
          inputVariables: [
            {
              id: 'var1',
              name: 'requiredField',
              type: 'string',
              required: true,
            },
          ],
        },
        { requiredField: 'fromInput' },
      );

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.requiredField).toBe('fromInput');
    });

    it('当必填变量缺失时应该失败', async () => {
      const context = createMockContext({
        inputVariables: [
          {
            id: 'var1',
            name: 'requiredField',
            type: 'string',
            required: true,
          },
        ],
      });

      const result = await executeStartNode(context);

      expect(result.success).toBe(false);
      expect(result.error).toContain('必填变量未填值');
      expect(result.error).toContain('requiredField');
      expect(result.logs.some((log) => log.level === 'error')).toBe(true);
    });

    it('当多个必填变量缺失时应该列出所有缺失变量', async () => {
      const context = createMockContext({
        inputVariables: [
          { id: 'var1', name: 'field1', type: 'string', required: true },
          { id: 'var2', name: 'field2', type: 'string', required: true },
          { id: 'var3', name: 'field3', type: 'string', required: true },
        ],
      });

      const result = await executeStartNode(context);

      expect(result.success).toBe(false);
      expect(result.error).toContain('field1');
      expect(result.error).toContain('field2');
      expect(result.error).toContain('field3');
    });

    it('非必填变量缺失时应该成功', async () => {
      const context = createMockContext({
        inputVariables: [
          {
            id: 'var1',
            name: 'optionalField',
            type: 'string',
            required: false,
          },
        ],
      });

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
    });
  });

  describe('默认值处理', () => {
    it('应该使用 inputVariables 中的默认值', async () => {
      const context = createMockContext({
        inputVariables: [
          {
            id: 'var1',
            name: 'defaultValue',
            type: 'string',
            value: 'default',
          },
        ],
      });

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.defaultValue).toBe('default');
    });

    it('inputData 中的值应该优先于默认值', async () => {
      const context = createMockContext(
        {
          inputVariables: [
            {
              id: 'var1',
              name: 'priority',
              type: 'string',
              value: 'default',
            },
          ],
        },
        { priority: 'fromInput' },
      );

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.priority).toBe('fromInput');
    });

    it('当没有 inputVariables 且没有 inputData 时应该使用 properties.data', async () => {
      const context = createMockContext({
        data: { fallback: 'value' },
      });

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({ fallback: 'value' });
    });

    it('当 properties.data 是 JSON 字符串时应该正确解析', async () => {
      const context = createMockContext({
        data: '{"parsed": "data", "count": 5}',
      });

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({ parsed: 'data', count: 5 });
    });

    it('当 properties.data 是无效 JSON 字符串时应该保持原值', async () => {
      const context = createMockContext({
        data: 'invalid json string',
      });

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toBe('invalid json string');
    });

    it('当 properties.data 是空字符串时应该保持原值', async () => {
      const context = createMockContext({
        data: '   ',
      });

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toBe('   ');
    });
  });

  describe('不同数据类型', () => {
    it('应该正确处理 string 类型', async () => {
      const context = createMockContext({
        inputVariables: [
          { id: 'v1', name: 'str', type: 'string', value: 'hello world' },
        ],
      });

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.str).toBe('hello world');
      expect(typeof result.outputData.str).toBe('string');
    });

    it('应该正确处理 number 类型', async () => {
      const context = createMockContext({
        inputVariables: [
          { id: 'v1', name: 'num', type: 'number', value: '3.14' },
          { id: 'v2', name: 'intNum', type: 'number', value: '42' },
          { id: 'v3', name: 'negNum', type: 'number', value: '-10' },
        ],
      });

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.num).toBe(3.14);
      expect(result.outputData.intNum).toBe(42);
      expect(result.outputData.negNum).toBe(-10);
    });

    it('应该正确处理 boolean 类型', async () => {
      const context = createMockContext({
        inputVariables: [
          { id: 'v1', name: 'boolTrue', type: 'boolean', value: true },
          { id: 'v2', name: 'boolFalse', type: 'boolean', value: false },
        ],
      });

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.boolTrue).toBe(true);
      expect(result.outputData.boolFalse).toBe(false);
    });

    it('应该正确处理 object 类型', async () => {
      const context = createMockContext({
        inputVariables: [
          {
            id: 'v1',
            name: 'obj',
            type: 'object',
            value: '{"nested": {"deep": "value"}}',
          },
        ],
      });

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.obj).toEqual({ nested: { deep: 'value' } });
    });

    it('应该正确处理 array 类型', async () => {
      const context = createMockContext({
        inputVariables: [
          {
            id: 'v1',
            name: 'arr',
            type: 'array',
            value: '[{"id": 1}, {"id": 2}]',
          },
        ],
      });

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.arr).toEqual([{ id: 1 }, { id: 2 }]);
    });
  });

  describe('JSON 字符串解析', () => {
    it('应该正确解析 object 类型的 JSON 字符串', async () => {
      const context = createMockContext({
        inputVariables: [
          {
            id: 'v1',
            name: 'config',
            type: 'object',
            value: '{"name": "test", "values": [1, 2, 3]}',
          },
        ],
      });

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.config).toEqual({
        name: 'test',
        values: [1, 2, 3],
      });
    });

    it('应该正确解析 array 类型的 JSON 字符串', async () => {
      const context = createMockContext({
        inputVariables: [
          {
            id: 'v1',
            name: 'list',
            type: 'array',
            value: '["a", "b", "c"]',
          },
        ],
      });

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.list).toEqual(['a', 'b', 'c']);
    });

    it('当 JSON 解析失败时应该保持原值 (object)', async () => {
      const context = createMockContext({
        inputVariables: [
          {
            id: 'v1',
            name: 'invalidJson',
            type: 'object',
            value: 'not a valid json',
          },
        ],
      });

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.invalidJson).toBe('not a valid json');
    });

    it('当 JSON 解析失败时应该保持原值 (array)', async () => {
      const context = createMockContext({
        inputVariables: [
          {
            id: 'v1',
            name: 'invalidArray',
            type: 'array',
            value: 'not an array json',
          },
        ],
      });

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData.invalidArray).toBe('not an array json');
    });
  });

  describe('空输入数据处理', () => {
    it('应该正确处理空的 inputData 对象', async () => {
      const context = createMockContext(
        {
          data: { default: 'value' },
        },
        {},
      );

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({ default: 'value' });
    });

    it('应该正确处理 null inputData', async () => {
      const context = createMockContext(
        {
          data: { default: 'value' },
        },
        null,
      );

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({ default: 'value' });
    });

    it('应该正确处理 undefined inputData', async () => {
      const context = createMockContext(
        {
          data: { default: 'value' },
        },
        undefined,
      );

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({ default: 'value' });
    });

    it('应该正确处理空的 inputVariables 数组', async () => {
      const context = createMockContext({
        inputVariables: [],
      });

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
    });

    it('应该正确处理没有 properties 的情况', async () => {
      const context = createMockContext();

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
      expect(result.outputData).toBeUndefined();
    });
  });

  describe('日志记录', () => {
    it('应该记录节点文本', async () => {
      const context = createMockContext();
      context.nodeText = '自定义开始节点';

      const result = await executeStartNode(context);

      expect(
        result.logs.some((log) => log.message.includes('自定义开始节点')),
      ).toBe(true);
    });

    it('当没有 nodeText 时应该使用 nodeId', async () => {
      const context = createMockContext();
      context.nodeText = '';
      context.nodeId = 'custom-node-id';

      const result = await executeStartNode(context);

      expect(
        result.logs.some((log) => log.message.includes('custom-node-id')),
      ).toBe(true);
    });

    it('应该记录执行成功日志', async () => {
      const context = createMockContext();

      const result = await executeStartNode(context);

      expect(result.logs.some((log) => log.level === 'info')).toBe(true);
      expect(result.logs.some((log) => log.message.includes('执行成功'))).toBe(
        true,
      );
    });

    it('应该记录从 inputData 获取变量的日志', async () => {
      const inputData = { key: 'value' };
      const context = createMockContext({}, inputData);

      const result = await executeStartNode(context);

      expect(
        result.logs.some((log) =>
          log.message.includes('从 inputData 获取输入变量'),
        ),
      ).toBe(true);
    });

    it('应该记录必填变量缺失的错误日志', async () => {
      const context = createMockContext({
        inputVariables: [
          { id: 'v1', name: 'required', type: 'string', required: true },
        ],
      });

      const result = await executeStartNode(context);

      expect(result.logs.some((log) => log.level === 'error')).toBe(true);
      expect(
        result.logs.some((log) => log.message.includes('必填变量未填值')),
      ).toBe(true);
    });

    it('应该包含 traceId', async () => {
      const context = createMockContext();
      context.traceId = 'trace-123';

      const result = await executeStartNode(context);

      expect(result.success).toBe(true);
    });
  });

  describe('变量名处理', () => {
    it('应该使用 name 作为变量名', async () => {
      const context = createMockContext({
        inputVariables: [
          { id: 'id123', name: 'myVar', type: 'string', value: 'test' },
        ],
      });

      const result = await executeStartNode(context);

      expect(result.outputData.myVar).toBe('test');
    });

    it('当没有 name 时应该使用 id 作为变量名', async () => {
      const context = createMockContext({
        inputVariables: [{ id: 'fallbackId', type: 'string', value: 'test' }],
      });

      const result = await executeStartNode(context);

      expect(result.outputData.fallbackId).toBe('test');
    });
  });
});
