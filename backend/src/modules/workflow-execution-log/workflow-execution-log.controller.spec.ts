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
    execution: undefined as unknown as WorkflowExecutionLog['execution'],
    ...overrides,
  });

  const mockService = {
    create: jest.fn(),
    createBatch: jest.fn(),
    findByExecution: jest.fn(),
    findAllByExecution: jest.fn(),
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
        items: [mockLog],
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
      expect(result.items).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it('should filter logs by logLevel', async () => {
      const mockLog = createMockLog({ logLevel: LogLevel.ERROR });
      const mockResult = {
        items: [mockLog],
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
      expect(result.items[0].logLevel).toBe(LogLevel.ERROR);
    });

    it('should use default pagination values', async () => {
      const mockResult = {
        items: [],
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
        items: mockLogs,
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

  describe('findAllByExecution', () => {
    it('should return all logs for an execution without pagination', async () => {
      const mockLogs = [
        createMockLog({ id: 'log-1' }),
        createMockLog({ id: 'log-2' }),
        createMockLog({ id: 'log-3' }),
      ];
      mockService.findAllByExecution.mockResolvedValue({ items: mockLogs });

      const result = await controller.findAllByExecution(mockExecutionId);

      expect(service.findAllByExecution).toHaveBeenCalledWith(
        mockExecutionId,
        undefined,
      );
      expect(result.items).toHaveLength(3);
    });

    it('should filter logs by logLevel parameter', async () => {
      const mockErrorLogs = [
        createMockLog({ id: 'log-1', logLevel: LogLevel.ERROR }),
        createMockLog({ id: 'log-2', logLevel: LogLevel.ERROR }),
      ];
      mockService.findAllByExecution.mockResolvedValue({
        items: mockErrorLogs,
      });

      const result = await controller.findAllByExecution(
        mockExecutionId,
        LogLevel.ERROR,
      );

      expect(service.findAllByExecution).toHaveBeenCalledWith(
        mockExecutionId,
        LogLevel.ERROR,
      );
      expect(result.items).toHaveLength(2);
      expect(result.items.every((log) => log.logLevel === LogLevel.ERROR)).toBe(
        true,
      );
    });

    it('should return empty array when no logs found', async () => {
      mockService.findAllByExecution.mockResolvedValue({ items: [] });

      const result = await controller.findAllByExecution(mockExecutionId);

      expect(result.items).toHaveLength(0);
      expect(result.items).toEqual([]);
    });

    it('should filter by different log levels', async () => {
      const logLevels = [
        LogLevel.DEBUG,
        LogLevel.INFO,
        LogLevel.WARN,
        LogLevel.ERROR,
        LogLevel.FATAL,
      ];

      for (const logLevel of logLevels) {
        const mockLogs = [createMockLog({ logLevel })];
        mockService.findAllByExecution.mockResolvedValue({ items: mockLogs });

        const result = await controller.findAllByExecution(
          mockExecutionId,
          logLevel,
        );

        expect(service.findAllByExecution).toHaveBeenCalledWith(
          mockExecutionId,
          logLevel,
        );
        expect(result.items[0].logLevel).toBe(logLevel);
      }
    });
  });
});
