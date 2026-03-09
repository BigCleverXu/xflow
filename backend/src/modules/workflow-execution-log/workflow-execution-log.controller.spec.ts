import { Test, TestingModule } from '@nestjs/testing';
import { WorkflowExecutionLogController } from './workflow-execution-log.controller';
import { WorkflowExecutionLogService } from './workflow-execution-log.service';
import { CreateWorkflowExecutionLogDto } from './dto/create-workflow-execution-log.dto';
import {
  WorkflowExecutionLog,
  LogLevel,
  LogCategory,
} from './entities/workflow-execution-log.entity';

describe('WorkflowExecutionLogController', () => {
  let controller: WorkflowExecutionLogController;
  let service: WorkflowExecutionLogService;

  const mockExecutionId = 'execution-uuid-1234';
  const mockLogId = 'log-uuid-1234';
  const mockNodeId = 'node-uuid-1234';

  const createMockLog = (
    overrides?: Partial<WorkflowExecutionLog>,
  ): WorkflowExecutionLog => ({
    id: mockLogId,
    instanceId: 'wf_instance_123',
    executionId: mockExecutionId,
    logTime: '20240101120000000',
    logLevel: LogLevel.INFO,
    message: 'Test log message',
    nodeId: mockNodeId,
    nodeType: 'http-node',
    operatorId: 'user-123',
    metadata: { key: 'value' },
    executionTime: 100,
    category: LogCategory.EXECUTION,
    source: 'test-source',
    traceId: 'trace-123',
    tags: ['test'],
    sequence: 1,
    execution: undefined as unknown as WorkflowExecutionLog['execution'],
    ...overrides,
  });

  const mockService = {
    create: jest.fn(),
    createBatch: jest.fn(),
    findByExecution: jest.fn(),
    findOne: jest.fn(),
    findByLevel: jest.fn(),
    findByNode: jest.fn(),
    removeByExecution: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WorkflowExecutionLogController],
      providers: [
        {
          provide: WorkflowExecutionLogService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<WorkflowExecutionLogController>(
      WorkflowExecutionLogController,
    );
    service = module.get<WorkflowExecutionLogService>(
      WorkflowExecutionLogService,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a log successfully', async () => {
      const createDto: CreateWorkflowExecutionLogDto = {
        executionId: mockExecutionId,
        logLevel: LogLevel.INFO,
        message: 'Test log message',
        nodeId: mockNodeId,
        nodeType: 'http-node',
        operatorId: 'user-123',
        metadata: { key: 'value' },
      };
      const mockLog = createMockLog();
      mockService.create.mockResolvedValue(mockLog);

      const result = await controller.create(createDto);

      expect(service.create).toHaveBeenCalledWith(mockExecutionId, createDto);
      expect(result).toEqual(mockLog);
    });

    it('should create a log with minimal fields', async () => {
      const createDto: CreateWorkflowExecutionLogDto = {
        executionId: mockExecutionId,
        logLevel: LogLevel.ERROR,
        message: 'Error occurred',
      };
      const mockLog = createMockLog({
        logLevel: LogLevel.ERROR,
        message: 'Error occurred',
        nodeId: undefined,
        nodeType: undefined,
        operatorId: undefined,
        metadata: undefined,
      });
      mockService.create.mockResolvedValue(mockLog);

      const result = await controller.create(createDto);

      expect(service.create).toHaveBeenCalledWith(mockExecutionId, createDto);
      expect(result.logLevel).toBe(LogLevel.ERROR);
      expect(result.message).toBe('Error occurred');
    });

    it('should create a log with FATAL level', async () => {
      const createDto: CreateWorkflowExecutionLogDto = {
        executionId: mockExecutionId,
        logLevel: LogLevel.FATAL,
        message: 'Fatal error occurred',
      };
      const mockLog = createMockLog({
        logLevel: LogLevel.FATAL,
        message: 'Fatal error occurred',
      });
      mockService.create.mockResolvedValue(mockLog);

      const result = await controller.create(createDto);

      expect(result.logLevel).toBe(LogLevel.FATAL);
    });

    it('should create a log with DEBUG level', async () => {
      const createDto: CreateWorkflowExecutionLogDto = {
        executionId: mockExecutionId,
        logLevel: LogLevel.DEBUG,
        message: 'Debug information',
      };
      const mockLog = createMockLog({
        logLevel: LogLevel.DEBUG,
        message: 'Debug information',
      });
      mockService.create.mockResolvedValue(mockLog);

      const result = await controller.create(createDto);

      expect(result.logLevel).toBe(LogLevel.DEBUG);
    });
  });

  describe('createBatch', () => {
    it('should create multiple logs in batch', async () => {
      const logs: CreateWorkflowExecutionLogDto[] = [
        {
          executionId: mockExecutionId,
          logLevel: LogLevel.INFO,
          message: 'Log 1',
        },
        {
          executionId: mockExecutionId,
          logLevel: LogLevel.WARN,
          message: 'Log 2',
        },
      ];
      const mockLogs = [
        createMockLog({ message: 'Log 1' }),
        createMockLog({ message: 'Log 2', logLevel: LogLevel.WARN }),
      ];
      mockService.createBatch.mockResolvedValue(mockLogs);

      const result = await controller.createBatch({
        executionId: mockExecutionId,
        logs,
      });

      expect(service.createBatch).toHaveBeenCalledWith(
        mockExecutionId,
        logs,
        undefined,
      );
      expect(result).toHaveLength(2);
      expect(result[0].message).toBe('Log 1');
      expect(result[1].message).toBe('Log 2');
    });

    it('should create batch with empty logs array', async () => {
      const logs: CreateWorkflowExecutionLogDto[] = [];
      mockService.createBatch.mockResolvedValue([]);

      const result = await controller.createBatch({
        executionId: mockExecutionId,
        logs,
      });

      expect(service.createBatch).toHaveBeenCalledWith(
        mockExecutionId,
        logs,
        undefined,
      );
      expect(result).toHaveLength(0);
    });

    it('should create batch with logs containing metadata', async () => {
      const logs: CreateWorkflowExecutionLogDto[] = [
        {
          executionId: mockExecutionId,
          logLevel: LogLevel.INFO,
          message: 'Log with metadata',
          metadata: { requestId: 'req-123', duration: 150 },
        },
      ];
      const mockLog = createMockLog({
        message: 'Log with metadata',
        metadata: { requestId: 'req-123', duration: 150 },
      });
      mockService.createBatch.mockResolvedValue([mockLog]);

      const result = await controller.createBatch({
        executionId: mockExecutionId,
        logs,
      });

      expect(result[0].metadata).toEqual({
        requestId: 'req-123',
        duration: 150,
      });
    });
  });

  describe('findByExecution', () => {
    it('should return paginated logs for an execution', async () => {
      const mockLog = createMockLog();
      const mockResult = {
        data: [mockLog],
        total: 1,
        page: 1,
        limit: 10,
      };
      mockService.findByExecution.mockResolvedValue(mockResult);

      const query = { page: 1, limit: 10 };
      const result = await controller.findByExecution(mockExecutionId, query);

      expect(service.findByExecution).toHaveBeenCalledWith(
        mockExecutionId,
        query,
      );
      expect(result.data).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it('should filter logs by logLevel', async () => {
      const mockLog = createMockLog({ logLevel: LogLevel.ERROR });
      const mockResult = {
        data: [mockLog],
        total: 1,
        page: 1,
        limit: 10,
      };
      mockService.findByExecution.mockResolvedValue(mockResult);

      const query = { page: 1, limit: 10, logLevel: LogLevel.ERROR };
      const result = await controller.findByExecution(mockExecutionId, query);

      expect(service.findByExecution).toHaveBeenCalledWith(
        mockExecutionId,
        expect.objectContaining({ logLevel: LogLevel.ERROR }),
      );
      expect(result.data[0].logLevel).toBe(LogLevel.ERROR);
    });

    it('should use default pagination values', async () => {
      const mockResult = {
        data: [],
        total: 0,
        page: 1,
        limit: 10,
      };
      mockService.findByExecution.mockResolvedValue(mockResult);

      const query = { page: 1, limit: 10 };
      const result = await controller.findByExecution(mockExecutionId, query);

      expect(service.findByExecution).toHaveBeenCalledWith(
        mockExecutionId,
        query,
      );
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
    });

    it('should return multiple pages of logs', async () => {
      const mockLogs = [
        createMockLog({ id: 'log-1' }),
        createMockLog({ id: 'log-2' }),
      ];
      const mockResult = {
        data: mockLogs,
        total: 25,
        page: 2,
        limit: 2,
      };
      mockService.findByExecution.mockResolvedValue(mockResult);

      const query = { page: 2, limit: 2 };
      const result = await controller.findByExecution(mockExecutionId, query);

      expect(result.page).toBe(2);
      expect(result.limit).toBe(2);
      expect(result.total).toBe(25);
    });
  });

  describe('findOne', () => {
    it('should return a log by id', async () => {
      const mockLog = createMockLog();
      mockService.findOne.mockResolvedValue(mockLog);

      const result = await controller.findOne(mockLogId);

      expect(service.findOne).toHaveBeenCalledWith(mockLogId);
      expect(result).toEqual(mockLog);
    });

    it('should throw error if log not found', async () => {
      const error = new Error('Log not found');
      mockService.findOne.mockRejectedValue(error);

      await expect(controller.findOne('non-existent-id')).rejects.toThrow();
    });

    it('should return log with all fields populated', async () => {
      const mockLog = createMockLog({
        id: mockLogId,
        executionId: mockExecutionId,
        logLevel: LogLevel.WARN,
        message: 'Warning message',
        nodeId: mockNodeId,
        nodeType: 'condition-node',
        operatorId: 'user-456',
        metadata: { condition: 'true' },
      });
      mockService.findOne.mockResolvedValue(mockLog);

      const result = await controller.findOne(mockLogId);

      expect(result.id).toBe(mockLogId);
      expect(result.executionId).toBe(mockExecutionId);
      expect(result.logLevel).toBe(LogLevel.WARN);
      expect(result.message).toBe('Warning message');
      expect(result.nodeId).toBe(mockNodeId);
      expect(result.nodeType).toBe('condition-node');
      expect(result.operatorId).toBe('user-456');
      expect(result.metadata).toEqual({ condition: 'true' });
    });
  });

  describe('findByLevel', () => {
    it('should return logs filtered by level', async () => {
      const mockLogs = [
        createMockLog({ logLevel: LogLevel.ERROR, message: 'Error 1' }),
        createMockLog({ logLevel: LogLevel.ERROR, message: 'Error 2' }),
      ];
      mockService.findByLevel.mockResolvedValue(mockLogs);

      const result = await controller.findByLevel(
        mockExecutionId,
        LogLevel.ERROR,
      );

      expect(service.findByLevel).toHaveBeenCalledWith(
        mockExecutionId,
        LogLevel.ERROR,
      );
      expect(result).toHaveLength(2);
      expect(result[0].logLevel).toBe(LogLevel.ERROR);
    });

    it('should return empty array if no logs match level', async () => {
      mockService.findByLevel.mockResolvedValue([]);

      const result = await controller.findByLevel(
        mockExecutionId,
        LogLevel.FATAL,
      );

      expect(service.findByLevel).toHaveBeenCalledWith(
        mockExecutionId,
        LogLevel.FATAL,
      );
      expect(result).toHaveLength(0);
    });

    it('should return DEBUG level logs', async () => {
      const mockLogs = [
        createMockLog({ logLevel: LogLevel.DEBUG, message: 'Debug 1' }),
      ];
      mockService.findByLevel.mockResolvedValue(mockLogs);

      const result = await controller.findByLevel(
        mockExecutionId,
        LogLevel.DEBUG,
      );

      expect(result[0].logLevel).toBe(LogLevel.DEBUG);
    });

    it('should return WARN level logs', async () => {
      const mockLogs = [
        createMockLog({ logLevel: LogLevel.WARN, message: 'Warning 1' }),
      ];
      mockService.findByLevel.mockResolvedValue(mockLogs);

      const result = await controller.findByLevel(
        mockExecutionId,
        LogLevel.WARN,
      );

      expect(result[0].logLevel).toBe(LogLevel.WARN);
    });

    it('should return INFO level logs', async () => {
      const mockLogs = [
        createMockLog({ logLevel: LogLevel.INFO, message: 'Info 1' }),
      ];
      mockService.findByLevel.mockResolvedValue(mockLogs);

      const result = await controller.findByLevel(
        mockExecutionId,
        LogLevel.INFO,
      );

      expect(result[0].logLevel).toBe(LogLevel.INFO);
    });
  });

  describe('findByNode', () => {
    it('should return logs filtered by node', async () => {
      const mockLogs = [
        createMockLog({ nodeId: mockNodeId, message: 'Node log 1' }),
        createMockLog({ nodeId: mockNodeId, message: 'Node log 2' }),
      ];
      mockService.findByNode.mockResolvedValue(mockLogs);

      const result = await controller.findByNode(mockExecutionId, mockNodeId);

      expect(service.findByNode).toHaveBeenCalledWith(
        mockExecutionId,
        mockNodeId,
      );
      expect(result).toHaveLength(2);
      expect(result[0].nodeId).toBe(mockNodeId);
    });

    it('should return empty array if no logs for node', async () => {
      mockService.findByNode.mockResolvedValue([]);

      const result = await controller.findByNode(
        mockExecutionId,
        'non-existent-node',
      );

      expect(service.findByNode).toHaveBeenCalledWith(
        mockExecutionId,
        'non-existent-node',
      );
      expect(result).toHaveLength(0);
    });

    it('should return logs for different node types', async () => {
      const httpNodeId = 'http-node-123';
      const mockLogs = [
        createMockLog({ nodeId: httpNodeId, nodeType: 'http-node' }),
      ];
      mockService.findByNode.mockResolvedValue(mockLogs);

      const result = await controller.findByNode(mockExecutionId, httpNodeId);

      expect(result[0].nodeId).toBe(httpNodeId);
      expect(result[0].nodeType).toBe('http-node');
    });

    it('should return logs with metadata for node', async () => {
      const mockLogs = [
        createMockLog({
          nodeId: mockNodeId,
          metadata: { input: { url: 'https://api.example.com' } },
        }),
      ];
      mockService.findByNode.mockResolvedValue(mockLogs);

      const result = await controller.findByNode(mockExecutionId, mockNodeId);

      expect(result[0].metadata).toEqual({
        input: { url: 'https://api.example.com' },
      });
    });
  });

  describe('removeByExecution', () => {
    it('should delete all logs for an execution', async () => {
      mockService.removeByExecution.mockResolvedValue({ deleted: 5 });

      const result = await controller.removeByExecution(mockExecutionId);

      expect(service.removeByExecution).toHaveBeenCalledWith(mockExecutionId);
      expect(result.deleted).toBe(5);
    });

    it('should return 0 if no logs deleted', async () => {
      mockService.removeByExecution.mockResolvedValue({ deleted: 0 });

      const result = await controller.removeByExecution(
        'non-existent-execution',
      );

      expect(service.removeByExecution).toHaveBeenCalledWith(
        'non-existent-execution',
      );
      expect(result.deleted).toBe(0);
    });

    it('should delete large number of logs', async () => {
      mockService.removeByExecution.mockResolvedValue({ deleted: 1000 });

      const result = await controller.removeByExecution(mockExecutionId);

      expect(result.deleted).toBe(1000);
    });

    it('should handle deletion with execution containing mixed log levels', async () => {
      mockService.removeByExecution.mockResolvedValue({ deleted: 15 });

      const result = await controller.removeByExecution(mockExecutionId);

      expect(service.removeByExecution).toHaveBeenCalledTimes(1);
      expect(result.deleted).toBe(15);
    });
  });
});
