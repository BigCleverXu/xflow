import { LogLevel } from '@/modules/workflow-execution-log/entities/workflow-execution-log.entity';
import {
  WorkflowExecutionLogger,
  WorkflowExecutionLoggerContext,
  createWorkflowLogger,
} from './workflow-execution-logger';

jest.mock('@/common/utils/timestamp.util', () => ({
  toTimestamp17: jest.fn().mockReturnValue('20240101123456789'),
}));

describe('WorkflowExecutionLogger', () => {
  let logger: WorkflowExecutionLogger;
  let mockCreateLog: jest.Mock;
  let context: WorkflowExecutionLoggerContext;

  beforeEach(() => {
    mockCreateLog = jest.fn().mockResolvedValue(undefined);
    context = {
      executionId: 'test-execution-id',
      workflowId: 'test-workflow-id',
      instanceId: 'test-instance-id',
      versionNumber: 1,
      executorId: 'test-executor-id',
      executorName: 'test-executor-name',
      traceId: 'test-trace-id',
      createLog: mockCreateLog,
    };
    logger = new WorkflowExecutionLogger(context);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createWorkflowLogger', () => {
    it('应该创建 WorkflowExecutionLogger 实例', () => {
      const result = createWorkflowLogger(context);
      expect(result).toBeInstanceOf(WorkflowExecutionLogger);
    });
  });

  describe('logWorkflowStart', () => {
    it('应该记录工作流开始执行日志', async () => {
      await logger.logWorkflowStart();

      expect(mockCreateLog).toHaveBeenCalledTimes(1);
      expect(mockCreateLog).toHaveBeenCalledWith(
        expect.objectContaining({
          logLevel: LogLevel.INFO,
          message: '工作流开始执行',
          instanceId: 'test-instance-id',
          operatorId: 'test-executor-id',
          source: 'workflow-engine',
          traceId: 'test-trace-id',
          tags: ['workflow-start', 'execution'],
        }),
      );
    });

    it('应该记录工作流开始执行日志并包含输入数据', async () => {
      const inputData = { key1: 'value1', key2: 'value2' };
      await logger.logWorkflowStart(inputData);

      expect(mockCreateLog).toHaveBeenCalledWith(
        expect.objectContaining({
          logLevel: LogLevel.INFO,
          message: '工作流开始执行',
          metadata: expect.objectContaining({
            workflowId: 'test-workflow-id',
            versionNumber: 1,
            inputData,
            executorId: 'test-executor-id',
            executorName: 'test-executor-name',
          }),
        }),
      );
    });
  });

  describe('logWorkflowComplete', () => {
    it('应该记录工作流执行完成日志', async () => {
      const resultSummary = { output: 'success' };
      await logger.logWorkflowComplete(resultSummary, 5, 10);

      expect(mockCreateLog).toHaveBeenCalledTimes(1);
      expect(mockCreateLog).toHaveBeenCalledWith(
        expect.objectContaining({
          logLevel: LogLevel.INFO,
          message: '工作流执行完成',
          metadata: {
            status: 'completed',
            resultSummary,
            completedNodes: 5,
            totalNodes: 10,
          },
        }),
      );
    });
  });

  describe('logWorkflowFailed', () => {
    it('应该记录工作流执行失败日志', async () => {
      const errorMessage = '节点执行超时';
      await logger.logWorkflowFailed(errorMessage);

      expect(mockCreateLog).toHaveBeenCalledTimes(1);
      expect(mockCreateLog).toHaveBeenCalledWith(
        expect.objectContaining({
          logLevel: LogLevel.ERROR,
          message: '工作流执行失败: 节点执行超时',
          metadata: {
            status: 'failed',
            errorMessage,
          },
        }),
      );
    });
  });

  describe('logWorkflowCancelled', () => {
    it('应该记录工作流取消日志（无节点ID）', async () => {
      await logger.logWorkflowCancelled();

      expect(mockCreateLog).toHaveBeenCalledTimes(1);
      expect(mockCreateLog).toHaveBeenCalledWith(
        expect.objectContaining({
          logLevel: LogLevel.INFO,
          message: '工作流执行已取消',
          metadata: {
            status: 'cancelled',
            nodeId: undefined,
          },
        }),
      );
    });

    it('应该记录工作流取消日志（包含节点ID）', async () => {
      await logger.logWorkflowCancelled('node-123');

      expect(mockCreateLog).toHaveBeenCalledWith(
        expect.objectContaining({
          logLevel: LogLevel.INFO,
          message: '工作流执行已取消',
          metadata: {
            status: 'cancelled',
            nodeId: 'node-123',
          },
        }),
      );
    });
  });

  describe('logNodeExecutionStart', () => {
    it('应该记录节点开始执行日志', async () => {
      await logger.logNodeExecutionStart(
        'node-1',
        'http-request',
        'HTTP请求节点',
      );

      expect(mockCreateLog).toHaveBeenCalledTimes(1);
      expect(mockCreateLog).toHaveBeenCalledWith(
        expect.objectContaining({
          logLevel: LogLevel.DEBUG,
          message: '节点 HTTP请求节点 开始执行',
          nodeId: 'node-1',
          nodeType: 'http-request',
          source: 'http-request',
          metadata: {
            nodeId: 'node-1',
            nodeType: 'http-request',
          },
        }),
      );
    });
  });

  describe('logNodeExecutionComplete', () => {
    it('应该记录节点执行完成日志', async () => {
      const inputData = { url: 'http://example.com' };
      const outputData = { status: 200, body: 'OK' };
      await logger.logNodeExecutionComplete(
        'node-1',
        'http-request',
        'HTTP请求节点',
        150,
        inputData,
        outputData,
      );

      expect(mockCreateLog).toHaveBeenCalledTimes(1);
      expect(mockCreateLog).toHaveBeenCalledWith(
        expect.objectContaining({
          logLevel: LogLevel.INFO,
          message: '节点 HTTP请求节点: 执行成功',
          nodeId: 'node-1',
          nodeType: 'http-request',
          source: 'http-request',
          executionTime: 150,
          metadata: {
            nodeId: 'node-1',
            nodeType: 'http-request',
            duration: 150,
            inputData,
            outputData,
          },
        }),
      );
    });
  });

  describe('logNodeExecutionError', () => {
    it('应该记录节点执行错误日志', async () => {
      const inputData = { url: 'http://example.com' };
      const errorMessage = '连接超时';
      await logger.logNodeExecutionError(
        'node-1',
        'http-request',
        'HTTP请求节点',
        errorMessage,
        300,
        inputData,
      );

      expect(mockCreateLog).toHaveBeenCalledTimes(1);
      expect(mockCreateLog).toHaveBeenCalledWith(
        expect.objectContaining({
          logLevel: LogLevel.ERROR,
          message: '节点 HTTP请求节点: 执行失败 | 错误: 连接超时',
          nodeId: 'node-1',
          nodeType: 'http-request',
          source: 'http-request',
          executionTime: 300,
          metadata: {
            nodeId: 'node-1',
            nodeType: 'http-request',
            duration: 300,
            inputData,
            error: errorMessage,
          },
        }),
      );
    });
  });

  describe('getLogExecution', () => {
    it('应该返回一个函数', () => {
      const logExecution = logger.getLogExecution();
      expect(typeof logExecution).toBe('function');
    });

    it('返回的函数应该正确调用内部 log 方法', async () => {
      const logExecution = logger.getLogExecution();
      const metadata = { customKey: 'customValue' };
      const options = {
        executionTime: 200,
        source: 'custom-source',
        tags: ['custom-tag'],
      };

      await logExecution(
        LogLevel.WARN,
        '自定义警告消息',
        'node-1',
        'custom-node',
        metadata,
        options,
      );

      expect(mockCreateLog).toHaveBeenCalledTimes(1);
      expect(mockCreateLog).toHaveBeenCalledWith(
        expect.objectContaining({
          logLevel: LogLevel.WARN,
          message: '自定义警告消息',
          nodeId: 'node-1',
          nodeType: 'custom-node',
          source: 'custom-source',
          executionTime: 200,
          tags: ['custom-tag'],
          metadata,
        }),
      );
    });

    it('返回的函数应该支持可选参数', async () => {
      const logExecution = logger.getLogExecution();

      await logExecution(LogLevel.INFO, '简单消息');

      expect(mockCreateLog).toHaveBeenCalledWith(
        expect.objectContaining({
          logLevel: LogLevel.INFO,
          message: '简单消息',
          nodeId: undefined,
          nodeType: undefined,
          source: 'workflow',
          tags: ['workflow-execution'],
        }),
      );
    });
  });

  describe('错误处理', () => {
    it('createLog 失败时应该捕获错误并输出到控制台', async () => {
      const loggerErrorSpy = jest
        .spyOn(logger['logger'], 'error')
        .mockImplementation();
      mockCreateLog.mockRejectedValue(new Error('数据库连接失败'));

      await logger.logWorkflowStart();

      expect(loggerErrorSpy).toHaveBeenCalledWith(
        '记录执行日志失败:',
        expect.any(Error),
      );

      loggerErrorSpy.mockRestore();
    });
  });
});
