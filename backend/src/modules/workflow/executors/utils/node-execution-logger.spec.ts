import {
  NodeExecutionLogger,
  createNodeLogger,
  type NodeExecutionLoggerOptions,
  type NodeExecutionLoggerContext,
} from './node-execution-logger';
import type {
  NodeExecutionContext,
  NodeExecutionLogDetails,
} from '@/modules/workflow/executors/node-executor.interface';

jest.mock('@/common/utils/timestamp.util', () => ({
  toTimestamp17: jest.fn().mockReturnValue('20240101123456789'),
}));

describe('NodeExecutionLogger', () => {
  const mockLogExecution = jest.fn();
  let mockContext: NodeExecutionLoggerContext;
  let logger: NodeExecutionLogger;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers().setSystemTime(new Date('2024-01-01T12:00:00.000Z'));

    mockContext = {
      nodeId: 'test-node-id',
      nodeType: 'http-node',
      nodeText: '测试节点',
      traceId: 'trace-123',
      startTime: Date.now(),
      inputData: { key: 'value' },
      logExecution: mockLogExecution,
    };

    logger = new NodeExecutionLogger(mockContext);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('构造函数', () => {
    it('应该使用默认选项创建实例', () => {
      const defaultLogger = new NodeExecutionLogger({
        nodeId: 'node-1',
        nodeType: 'start-node',
        nodeText: '开始',
        startTime: Date.now(),
        inputData: {},
      });

      expect(defaultLogger).toBeInstanceOf(NodeExecutionLogger);
    });

    it('应该使用自定义选项创建实例', () => {
      const options: NodeExecutionLoggerOptions = {
        logInputData: false,
        logOutputData: false,
      };

      const customLogger = new NodeExecutionLogger(mockContext, options);

      expect(customLogger).toBeInstanceOf(NodeExecutionLogger);
    });
  });

  describe('getLogs', () => {
    it('初始状态应该返回空数组', () => {
      expect(logger.getLogs()).toEqual([]);
    });

    it('应该返回所有记录的日志', () => {
      logger.logInfo('info message');
      logger.logDebug('debug message');

      const logs = logger.getLogs();

      expect(logs).toHaveLength(2);
      expect(logs[0].message).toBe('info message');
      expect(logs[1].message).toBe('debug message');
    });
  });

  describe('logDebug', () => {
    it('应该记录 debug 级别日志', () => {
      const result = logger.logDebug('debug message');

      expect(result.level).toBe('debug');
      expect(result.message).toBe('debug message');
      expect(result.timestamp).toBeInstanceOf(Date);
    });

    it('应该将日志添加到日志数组', () => {
      logger.logDebug('first debug');
      logger.logDebug('second debug');

      expect(logger.getLogs()).toHaveLength(2);
    });
  });

  describe('logWarning', () => {
    it('应该记录 warning 级别日志', () => {
      const result = logger.logWarning('warning message');

      expect(result.level).toBe('warning');
      expect(result.message).toBe('warning message');
      expect(result.timestamp).toBeInstanceOf(Date);
    });
  });

  describe('logInfo', () => {
    it('应该记录 info 级别日志', () => {
      const result = logger.logInfo('info message');

      expect(result.level).toBe('info');
      expect(result.message).toBe('info message');
      expect(result.timestamp).toBeInstanceOf(Date);
    });
  });

  describe('logError', () => {
    it('应该记录 error 级别日志', () => {
      const result = logger.logError('error message');

      expect(result.level).toBe('error');
      expect(result.message).toBe('error message');
      expect(result.timestamp).toBeInstanceOf(Date);
    });
  });

  describe('logSuccess', () => {
    it('应该记录成功日志并调用持久化', async () => {
      jest.advanceTimersByTime(100);

      await logger.logSuccess({ result: 'success' }, '执行成功');

      const logs = logger.getLogs();
      expect(logs).toHaveLength(1);
      expect(logs[0].level).toBe('info');
      expect(logs[0].message).toBe('执行成功');
    });

    it('应该调用 logExecution 进行持久化', async () => {
      jest.advanceTimersByTime(150);

      await logger.logSuccess({ data: 'output' }, '操作完成');

      expect(mockLogExecution).toHaveBeenCalledTimes(1);
      const [level, message, details, duration] =
        mockLogExecution.mock.calls[0];

      expect(level).toBe('info');
      expect(message).toBe('操作完成');
      expect(duration).toBe(150);
      expect(details.nodeId).toBe('test-node-id');
      expect(details.nodeType).toBe('http-node');
      expect(details.executionStatus).toBe('completed');
      expect(details.outputData).toEqual({ data: 'output' });
    });

    it('应该包含额外信息到 details', async () => {
      await logger.logSuccess({ result: 'ok' }, '成功', {
        extraField: 'extraValue',
      });

      expect(mockLogExecution).toHaveBeenCalled();
      const details = mockLogExecution.mock
        .calls[0][2] as NodeExecutionLogDetails;
      expect(details.extraField).toBe('extraValue');
    });

    it('当 logInputData 为 false 时不应该记录输入数据', async () => {
      const customLogger = new NodeExecutionLogger(mockContext, {
        logInputData: false,
      });

      await customLogger.logSuccess({ result: 'ok' }, '成功');

      const details = mockLogExecution.mock
        .calls[0][2] as NodeExecutionLogDetails;
      expect(details.inputData).toBeUndefined();
    });

    it('当 logOutputData 为 false 时不应该记录输出数据', async () => {
      const customLogger = new NodeExecutionLogger(mockContext, {
        logOutputData: false,
      });

      await customLogger.logSuccess({ result: 'ok' }, '成功');

      const details = mockLogExecution.mock
        .calls[0][2] as NodeExecutionLogDetails;
      expect(details.outputData).toBeUndefined();
    });

    it('当没有 logExecution 函数时不应报错', async () => {
      const noPersistContext = { ...mockContext, logExecution: undefined };
      const noPersistLogger = new NodeExecutionLogger(noPersistContext);

      await expect(
        noPersistLogger.logSuccess({ result: 'ok' }, '成功'),
      ).resolves.not.toThrow();
    });
  });

  describe('logFailure', () => {
    it('应该记录错误日志', async () => {
      await logger.logFailure('执行失败');

      const logs = logger.getLogs();
      expect(logs).toHaveLength(1);
      expect(logs[0].level).toBe('error');
      expect(logs[0].message).toBe('执行失败');
    });

    it('应该调用 logExecution 进行持久化', async () => {
      jest.advanceTimersByTime(200);

      await logger.logFailure('网络错误', { partial: 'data' });

      expect(mockLogExecution).toHaveBeenCalledTimes(1);
      const [level, message, details, duration] =
        mockLogExecution.mock.calls[0];

      expect(level).toBe('error');
      expect(message).toBe('网络错误');
      expect(duration).toBe(200);
      expect(details.nodeId).toBe('test-node-id');
      expect(details.executionStatus).toBe('error');
      expect(details.error).toBe('网络错误');
      expect(details.outputData).toEqual({ partial: 'data' });
    });

    it('应该支持没有 outputData 的调用', async () => {
      await logger.logFailure('简单错误');

      const details = mockLogExecution.mock
        .calls[0][2] as NodeExecutionLogDetails;
      expect(details.error).toBe('简单错误');
    });

    it('应该包含额外信息到 details', async () => {
      await logger.logFailure('错误', undefined, { errorCode: 'E001' });

      const details = mockLogExecution.mock
        .calls[0][2] as NodeExecutionLogDetails;
      expect(details.errorCode).toBe('E001');
    });

    it('当没有 logExecution 函数时不应报错', async () => {
      const noPersistContext = { ...mockContext, logExecution: undefined };
      const noPersistLogger = new NodeExecutionLogger(noPersistContext);

      await expect(noPersistLogger.logFailure('错误')).resolves.not.toThrow();
    });
  });

  describe('getDuration', () => {
    it('应该返回从开始到现在的持续时间', () => {
      jest.advanceTimersByTime(500);

      const duration = logger.getDuration();

      expect(duration).toBe(500);
    });

    it('应该返回正确的持续时间（多次调用）', () => {
      jest.advanceTimersByTime(100);
      expect(logger.getDuration()).toBe(100);

      jest.advanceTimersByTime(200);
      expect(logger.getDuration()).toBe(300);
    });
  });

  describe('getNodeText', () => {
    it('应该返回 nodeText', () => {
      expect(logger.getNodeText()).toBe('测试节点');
    });

    it('当 nodeText 为空时应该返回 nodeId', () => {
      const emptyTextContext = { ...mockContext, nodeText: '' };
      const emptyTextLogger = new NodeExecutionLogger(emptyTextContext);

      expect(emptyTextLogger.getNodeText()).toBe('test-node-id');
    });

    it('当 nodeText 为 undefined 时应该返回 nodeId', () => {
      const undefinedTextContext = {
        ...mockContext,
        nodeText: undefined as any,
      };
      const undefinedTextLogger = new NodeExecutionLogger(undefinedTextContext);

      expect(undefinedTextLogger.getNodeText()).toBe('test-node-id');
    });
  });

  describe('buildSuccessMessage', () => {
    it('应该构建成功消息', () => {
      const message = logger.buildSuccessMessage('执行成功');

      expect(message).toBe('HTTP请求节点 测试节点: 执行成功');
    });

    it('应该包含详细信息', () => {
      const message = logger.buildSuccessMessage('处理完成', '耗时 100ms');

      expect(message).toBe('HTTP请求节点 测试节点: 处理完成 | 耗时 100ms');
    });

    it('应该为不同节点类型返回正确的标签', () => {
      const startNodeContext = { ...mockContext, nodeType: 'start-node' };
      const startNodeLogger = new NodeExecutionLogger(startNodeContext);

      const message = startNodeLogger.buildSuccessMessage('启动');

      expect(message).toContain('开始节点');
    });
  });

  describe('buildErrorMessage', () => {
    it('应该构建错误消息', () => {
      const message = logger.buildErrorMessage('执行失败', '连接超时');

      expect(message).toBe('HTTP请求节点 测试节点: 执行失败 | 错误: 连接超时');
    });

    it('应该为不同节点类型返回正确的标签', () => {
      const endNodeContext = { ...mockContext, nodeType: 'end-node' };
      const endNodeLogger = new NodeExecutionLogger(endNodeContext);

      const message = endNodeLogger.buildErrorMessage('结束', '状态码错误');

      expect(message).toContain('结束节点');
    });
  });

  describe('getNodeTypeLabel', () => {
    it('应该返回开始节点的中文标签', () => {
      const startLogger = new NodeExecutionLogger({
        ...mockContext,
        nodeType: 'start-node',
      });

      expect(startLogger.buildSuccessMessage('启动')).toContain('开始节点');
    });

    it('应该返回结束节点的中文标签', () => {
      const endLogger = new NodeExecutionLogger({
        ...mockContext,
        nodeType: 'end-node',
      });

      expect(endLogger.buildSuccessMessage('完成')).toContain('结束节点');
    });

    it('应该返回条件判断节点的中文标签', () => {
      const conditionLogger = new NodeExecutionLogger({
        ...mockContext,
        nodeType: 'condition-node',
      });

      expect(conditionLogger.buildSuccessMessage('判断')).toContain(
        '条件判断节点',
      );
    });

    it('应该返回开关节点的中文标签', () => {
      const switchLogger = new NodeExecutionLogger({
        ...mockContext,
        nodeType: 'switch-node',
      });

      expect(switchLogger.buildSuccessMessage('切换')).toContain('开关节点');
    });

    it('应该返回 HTTP 请求节点的中文标签', () => {
      const httpLogger = new NodeExecutionLogger({
        ...mockContext,
        nodeType: 'http-node',
      });

      expect(httpLogger.buildSuccessMessage('请求')).toContain('HTTP请求节点');
    });

    it('应该返回延迟节点的中文标签', () => {
      const delayLogger = new NodeExecutionLogger({
        ...mockContext,
        nodeType: 'delay-node',
      });

      expect(delayLogger.buildSuccessMessage('延迟')).toContain('延迟节点');
    });

    it('对于未知节点类型应该返回原始类型', () => {
      const unknownLogger = new NodeExecutionLogger({
        ...mockContext,
        nodeType: 'custom-node',
      });

      expect(unknownLogger.buildSuccessMessage('自定义')).toContain(
        'custom-node',
      );
    });
  });

  describe('formatInputData', () => {
    it('应该将简单对象格式化为带节点名称前缀的格式', () => {
      const context = {
        ...mockContext,
        inputData: { name: '张三', age: 25 },
      };
      const testLogger = new NodeExecutionLogger(context);

      const result = testLogger.formatInputData(context.inputData);

      expect(result).toEqual({
        '测试节点.name': '张三',
        '测试节点.age': 25,
      });
    });

    it('应该处理嵌套对象并使用点号路径', () => {
      const context = {
        ...mockContext,
        inputData: {
          user: {
            name: '李四',
            address: {
              city: '北京',
            },
          },
        },
      };
      const testLogger = new NodeExecutionLogger(context);

      const result = testLogger.formatInputData(context.inputData);

      expect(result).toEqual({
        '测试节点.user.name': '李四',
        '测试节点.user.address.city': '北京',
      });
    });

    it('应该处理空对象', () => {
      const context = { ...mockContext, inputData: {} };
      const testLogger = new NodeExecutionLogger(context);

      const result = testLogger.formatInputData(context.inputData);

      expect(result).toEqual({});
    });

    it('应该处理 null 值', () => {
      const context = { ...mockContext, inputData: null };
      const testLogger = new NodeExecutionLogger(context);

      const result = testLogger.formatInputData(context.inputData);

      expect(result).toEqual({});
    });

    it('应该处理 undefined 值', () => {
      const context = { ...mockContext, inputData: undefined };
      const testLogger = new NodeExecutionLogger(context);

      const result = testLogger.formatInputData(context.inputData);

      expect(result).toEqual({});
    });

    it('应该处理数组类型的值', () => {
      const context = {
        ...mockContext,
        inputData: { items: ['a', 'b', 'c'] },
      };
      const testLogger = new NodeExecutionLogger(context);

      const result = testLogger.formatInputData(context.inputData);

      expect(result).toEqual({
        '测试节点.items': ['a', 'b', 'c'],
      });
    });

    it('应该处理包含 null 值的对象', () => {
      const context = {
        ...mockContext,
        inputData: { name: '王五', email: null },
      };
      const testLogger = new NodeExecutionLogger(context);

      const result = testLogger.formatInputData(context.inputData);

      expect(result).toEqual({
        '测试节点.name': '王五',
        '测试节点.email': null,
      });
    });

    it('应该使用 nodeId 作为节点名称当 nodeText 为空时', () => {
      const context = {
        ...mockContext,
        nodeText: '',
        inputData: { value: 123 },
      };
      const testLogger = new NodeExecutionLogger(context);

      const result = testLogger.formatInputData(context.inputData);

      expect(result).toEqual({
        'test-node-id.value': 123,
      });
    });

    it('应该处理非对象类型的 inputData', () => {
      const context = { ...mockContext, inputData: 'simple string' };
      const testLogger = new NodeExecutionLogger(context);

      const result = testLogger.formatInputData(context.inputData);

      expect(result).toEqual({
        测试节点: 'simple string',
      });
    });
  });
});

describe('createNodeLogger', () => {
  const mockLogExecution = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers().setSystemTime(new Date('2024-01-01T12:00:00.000Z'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('应该创建 NodeExecutionLogger 实例', () => {
    const context: NodeExecutionContext = {
      nodeId: 'node-1',
      nodeType: 'start-node',
      nodeText: '开始',
      properties: {},
      inputData: {},
      outputCache: new Map(),
    };

    const logger = createNodeLogger(context);

    expect(logger).toBeInstanceOf(NodeExecutionLogger);
  });

  it('应该正确传递上下文参数', () => {
    const context: NodeExecutionContext = {
      nodeId: 'node-123',
      nodeType: 'http-node',
      nodeText: 'HTTP请求',
      properties: { url: 'https://example.com' },
      inputData: { body: { name: 'test' } },
      traceId: 'trace-456',
      outputCache: new Map(),
      logExecution: mockLogExecution,
    };

    const logger = createNodeLogger(context);

    expect(logger.getNodeText()).toBe('HTTP请求');
  });

  it('应该支持自定义选项', () => {
    const context: NodeExecutionContext = {
      nodeId: 'node-1',
      nodeType: 'start-node',
      nodeText: '开始',
      properties: {},
      inputData: { secret: 'data' },
      outputCache: new Map(),
    };

    const options: NodeExecutionLoggerOptions = {
      logInputData: false,
      logOutputData: false,
    };

    const logger = createNodeLogger(context, options);

    expect(logger).toBeInstanceOf(NodeExecutionLogger);
  });

  it('应该正确设置 startTime', () => {
    const context: NodeExecutionContext = {
      nodeId: 'node-1',
      nodeType: 'start-node',
      nodeText: '开始',
      properties: {},
      inputData: {},
      outputCache: new Map(),
    };

    const beforeTime = Date.now();
    const logger = createNodeLogger(context);
    const afterTime = Date.now();

    const duration = logger.getDuration();
    expect(duration).toBeGreaterThanOrEqual(0);
    expect(duration).toBeLessThanOrEqual(afterTime - beforeTime + 1);
  });

  it('应该正确传递 logExecution 函数', async () => {
    const context: NodeExecutionContext = {
      nodeId: 'node-1',
      nodeType: 'start-node',
      nodeText: '开始',
      properties: {},
      inputData: {},
      outputCache: new Map(),
      logExecution: mockLogExecution,
    };

    const logger = createNodeLogger(context);
    await logger.logSuccess({ result: 'ok' }, '成功');

    expect(mockLogExecution).toHaveBeenCalled();
  });
});
