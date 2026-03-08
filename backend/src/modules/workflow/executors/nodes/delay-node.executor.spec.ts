import { executeDelayNode } from './delay-node.executor';
import type { NodeExecutionContext } from '../node-executor.interface';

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

  describe('使用 delay 属性配置延迟时间', () => {
    it('应该正确处理毫秒单位延迟', async () => {
      const context = createMockContext({
        delay: 100,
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
        delay: 2,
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
        delay: 1,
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

  describe('向后兼容：使用 timeout 属性配置延迟时间', () => {
    it('应该使用 timeout 属性作为延迟时间并发出警告', async () => {
      const context = createMockContext({
        timeout: 500,
        units: 'milliseconds',
      });

      const resultPromise = executeDelayNode(context);

      jest.advanceTimersByTime(500);
      const result = await resultPromise;

      expect(result.success).toBe(true);
      expect(result.logs).toHaveLength(2);
      expect(result.logs[0].level).toBe('warning');
      expect(result.logs[0].message).toContain("建议迁移到 'delay' 属性");
      expect(result.logs[1].level).toBe('info');
    });

    it('应该正确处理 timeout 属性的秒单位', async () => {
      const context = createMockContext({
        timeout: 10,
        units: 'seconds',
      });

      const resultPromise = executeDelayNode(context);

      jest.advanceTimersByTime(10000);
      const result = await resultPromise;

      expect(result.success).toBe(true);
      expect(result.logs[0].level).toBe('warning');
      expect(result.logs[1].message).toContain('延迟时间: 10秒');
      expect(result.logs[1].message).toContain('10000ms');
    });
  });

  describe('默认值处理', () => {
    it('当没有 delay 和 timeout 时应使用默认值 1000ms', async () => {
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
        delay: 200,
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
      const context = createMockContext({ delay: 50 }, inputData);

      const resultPromise = executeDelayNode(context);

      jest.advanceTimersByTime(50);
      const result = await resultPromise;

      expect(result.success).toBe(true);
      expect(result.outputData).toEqual(inputData);
    });

    it('应该正确处理空输入数据', async () => {
      const context = createMockContext({ delay: 50 }, null);

      const resultPromise = executeDelayNode(context);

      jest.advanceTimersByTime(50);
      const result = await resultPromise;

      expect(result.success).toBe(true);
      expect(result.outputData).toBeNull();
    });
  });

  describe('日志记录', () => {
    it('应该记录节点文本', async () => {
      const context = createMockContext({ delay: 50 });
      context.nodeText = '自定义延迟节点';

      const resultPromise = executeDelayNode(context);

      jest.advanceTimersByTime(50);
      const result = await resultPromise;

      expect(result.logs[0].message).toContain('自定义延迟节点');
    });

    it('应该记录实际耗时', async () => {
      const context = createMockContext({ delay: 100 });

      const resultPromise = executeDelayNode(context);

      jest.advanceTimersByTime(100);
      const result = await resultPromise;

      expect(result.logs[0].message).toMatch(/实际耗时: \d+ms/);
    });
  });

  describe('delay 属性优先级', () => {
    it('当同时存在 delay 和 timeout 时应优先使用 delay', async () => {
      const context = createMockContext({
        delay: 200,
        timeout: 500,
        units: 'milliseconds',
      });

      const resultPromise = executeDelayNode(context);

      jest.advanceTimersByTime(200);
      const result = await resultPromise;

      expect(result.success).toBe(true);
      expect(result.logs).toHaveLength(1);
      expect(result.logs[0].level).toBe('info');
      expect(result.logs[0].message).toContain('延迟时间: 200毫秒');
    });
  });
});
