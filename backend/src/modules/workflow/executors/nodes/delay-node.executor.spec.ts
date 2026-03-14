import { executeDelayNode } from './delay-node.executor';
import type { NodeExecutionContext } from '@/modules/workflow/executors/node-executor.interface';

describe('executeDelayNode', () => {
  const createMockContext = (
    properties: Record<string, any> = {},
    inputData: any = { test: 'data' },
  ): NodeExecutionContext => ({
    nodeId: 'test-node-id',
    nodeType: 'delay-node',
    nodeText: '测试延迟节点',
    properties,
    inputData,
    outputCache: new Map(),
  });

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('使用 timeout 属性配置延迟时间', () => {
    it('应该正确处理毫秒单位延迟', async () => {
      const context = createMockContext({
        timeout: 100,
        units: 'milliseconds',
      });

      const resultPromise = executeDelayNode(context);

      jest.advanceTimersByTime(100);
      const result = await resultPromise;

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({ test: 'data' });
      expect(result.logs).toHaveLength(1);
      expect(result.logs[0].level).toBe('info');
      expect(result.logs[0].message).toContain('延迟时间: 100毫秒');
    });

    it('应该正确处理秒单位延迟', async () => {
      const context = createMockContext({
        timeout: 2,
        units: 'seconds',
      });

      const resultPromise = executeDelayNode(context);

      jest.advanceTimersByTime(2000);
      const result = await resultPromise;

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual({ test: 'data' });
      expect(result.logs[0].message).toContain('延迟时间: 2秒');
      expect(result.logs[0].message).toContain('2000ms');
    });

    it('应该正确处理分钟单位延迟', async () => {
      const context = createMockContext({
        timeout: 1,
        units: 'minutes',
      });

      const resultPromise = executeDelayNode(context);

      jest.advanceTimersByTime(60000);
      const result = await resultPromise;

      expect(result.success).toBe(true);
      expect(result.logs[0].message).toContain('延迟时间: 1分钟');
      expect(result.logs[0].message).toContain('60000ms');
    });
  });

  describe('默认值处理', () => {
    it('当没有 timeout 时应使用默认值 1000ms', async () => {
      const context = createMockContext({
        units: 'milliseconds',
      });

      const resultPromise = executeDelayNode(context);

      jest.advanceTimersByTime(1000);
      const result = await resultPromise;

      expect(result.success).toBe(true);
      expect(result.logs[0].message).toContain('延迟时间: 1000毫秒');
    });

    it('当没有 units 时应默认使用毫秒单位', async () => {
      const context = createMockContext({
        timeout: 200,
      });

      const resultPromise = executeDelayNode(context);

      jest.advanceTimersByTime(200);
      const result = await resultPromise;

      expect(result.success).toBe(true);
      expect(result.logs[0].message).toContain('延迟时间: 200毫秒');
    });
  });

  describe('输出数据传递', () => {
    it('应该正确传递输入数据到输出', async () => {
      const inputData = {
        message: 'hello',
        count: 42,
        nested: { key: 'value' },
      };
      const context = createMockContext({ timeout: 50 }, inputData);

      const resultPromise = executeDelayNode(context);

      jest.advanceTimersByTime(50);
      const result = await resultPromise;

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual(inputData);
    });

    it('应该正确处理空输入数据', async () => {
      const context = createMockContext({ timeout: 50 }, null);

      const resultPromise = executeDelayNode(context);

      jest.advanceTimersByTime(50);
      const result = await resultPromise;

      expect(result.success).toBe(true);
      expect(result.outputData).toBeNull();
    });
  });

  describe('日志记录', () => {
    it('应该记录节点文本', async () => {
      const context = createMockContext({ timeout: 50 });
      context.nodeText = '自定义延迟节点';

      const resultPromise = executeDelayNode(context);

      jest.advanceTimersByTime(50);
      const result = await resultPromise;

      expect(result.logs[0].message).toContain('自定义延迟节点');
    });

    it('应该记录延迟时间信息', async () => {
      const context = createMockContext({ timeout: 100 });

      const resultPromise = executeDelayNode(context);

      jest.advanceTimersByTime(100);
      const result = await resultPromise;

      expect(result.logs[0].message).toMatch(/延迟时间: 100毫秒/);
      expect(result.logs[0].message).toMatch(/\d+ms/);
    });
  });
});
