import { Test, TestingModule } from '@nestjs/testing';
import { WorkflowExecutionLogService } from './workflow-execution-log.service';
import {
  WorkflowExecutionLog,
  LogLevel,
  LogCategory,
} from './entities/workflow-execution-log.entity';
import { CreateWorkflowExecutionLogDto } from './dto/create-workflow-execution-log.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { PaginationService } from '../../common/services/pagination.service';

describe('WorkflowExecutionLogService', () => {
  let service: WorkflowExecutionLogService;

  const executionId = 'test-execution-id';
  const logId = 'test-log-id';

  const mockLog: WorkflowExecutionLog = {
    id: logId,
    instanceId: 'wf_instance_123',
    executionId,
    logTime: '20240101120000000',
    logLevel: LogLevel.INFO,
    message: 'Test log message',
    nodeId: 'node-1',
    nodeType: 'start',
    operatorId: 'operator-1',
    metadata: { key: 'value' },
    executionTime: 100,
    category: LogCategory.EXECUTION,
    source: 'test-source',
    traceId: 'trace-123',
    tags: ['test'],
    execution: null as any,
  };

  const createDto: CreateWorkflowExecutionLogDto = {
    executionId,
    logLevel: LogLevel.INFO,
    message: 'Test log message',
    nodeId: 'node-1',
    nodeType: 'start',
    operatorId: 'operator-1',
    metadata: { key: 'value' },
  };

  const mockPrismaService = {
    workflowExecutionLog: {
      create: jest.fn(),
      createMany: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
    },
  };

  const mockPaginationService = {
    paginate: jest.fn().mockImplementation((model, options) => {
      const page = options.page || 1;
      const limit = options.limit || 10;
      return Promise.resolve({
        items: [],
        total: 0,
        page,
        limit,
        totalPages: 0,
      });
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WorkflowExecutionLogService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: PaginationService,
          useValue: mockPaginationService,
        },
      ],
    }).compile();

    service = module.get<WorkflowExecutionLogService>(
      WorkflowExecutionLogService,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a log successfully', async () => {
      mockPrismaService.workflowExecutionLog.create.mockResolvedValue(mockLog);

      const result = await service.create(executionId, createDto);

      expect(
        mockPrismaService.workflowExecutionLog.create,
      ).toHaveBeenCalledWith({
        data: expect.objectContaining({
          ...createDto,
          executionId,
          logTime: expect.any(String),
          category: expect.any(String),
          source: expect.any(String),
          tags: expect.any(Array),
        }),
      });
      expect(result).toEqual(mockLog);
    });

    it('should set executionTime to 1 when executionTime is 0', async () => {
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      const dtoWithZeroTime = { ...createDto, executionTime: 0 };
      const expectedLog = { ...mockLog, executionTime: 1 };

      mockPrismaService.workflowExecutionLog.create.mockResolvedValue(
        expectedLog,
      );

      const result = await service.create(executionId, dtoWithZeroTime);

      expect(consoleWarnSpy).toHaveBeenCalledWith(
        `Execution time is 0 for execution ${executionId}, setting minimum value 1`,
      );
      expect(result.executionTime).toBe(1);

      consoleWarnSpy.mockRestore();
    });

    it('should set executionTime to null when executionTime is negative', async () => {
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      const dtoWithNegativeTime = { ...createDto, executionTime: -10 };
      const expectedLog = { ...mockLog, executionTime: undefined };

      mockPrismaService.workflowExecutionLog.create.mockResolvedValue(
        expectedLog,
      );

      await service.create(executionId, dtoWithNegativeTime);

      expect(consoleWarnSpy).toHaveBeenCalledWith(
        `Invalid executionTime: -10 for execution ${executionId}, setting to null`,
      );

      consoleWarnSpy.mockRestore();
    });

    it('should keep normal executionTime value unchanged', async () => {
      const dtoWithNormalTime = { ...createDto, executionTime: 100 };
      const expectedLog = { ...mockLog, executionTime: 100 };

      mockPrismaService.workflowExecutionLog.create.mockResolvedValue(
        expectedLog,
      );

      const result = await service.create(executionId, dtoWithNormalTime);

      expect(result.executionTime).toBe(100);
    });
  });

  describe('createBatch', () => {
    it('should create multiple logs successfully', async () => {
      const logs = [createDto, { ...createDto, message: 'Second log' }];
      const mockLogs = [
        { ...mockLog, id: 'log-1' },
        { ...mockLog, id: 'log-2', message: 'Second log' },
      ];

      mockPrismaService.workflowExecutionLog.createMany.mockResolvedValue({
        count: 2,
      });
      mockPrismaService.workflowExecutionLog.findMany.mockResolvedValue(
        mockLogs,
      );

      const result = await service.createBatch(executionId, logs);

      expect(
        mockPrismaService.workflowExecutionLog.createMany,
      ).toHaveBeenCalled();
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('log-1');
      expect(result[1].id).toBe('log-2');
    });

    it('should handle empty batch', async () => {
      const result = await service.createBatch(executionId, []);

      expect(result).toEqual([]);
    });
  });

  describe('findByExecution', () => {
    it('should find logs by execution id with pagination', async () => {
      mockPaginationService.paginate.mockResolvedValue({
        items: [mockLog],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });

      const result = await service.findByExecution(executionId, {
        page: 1,
        limit: 10,
      });

      expect(mockPaginationService.paginate).toHaveBeenCalledWith(
        mockPrismaService.workflowExecutionLog,
        expect.objectContaining({
          page: 1,
          limit: 10,
          where: { executionId },
        }),
      );
      expect(result).toEqual({
        items: [mockLog],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });
    });

    it('should filter by logLevel when provided', async () => {
      mockPaginationService.paginate.mockResolvedValue({
        items: [mockLog],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });

      await service.findByExecution(executionId, {
        page: 1,
        limit: 10,
        logLevel: LogLevel.ERROR,
      });

      expect(mockPaginationService.paginate).toHaveBeenCalledWith(
        mockPrismaService.workflowExecutionLog,
        expect.objectContaining({
          where: { executionId, logLevel: LogLevel.ERROR },
        }),
      );
    });

    it('should calculate correct offset for different pages', async () => {
      mockPaginationService.paginate.mockResolvedValue({
        items: [],
        total: 0,
        page: 3,
        limit: 20,
        totalPages: 0,
      });

      await service.findByExecution(executionId, { page: 3, limit: 20 });

      expect(mockPaginationService.paginate).toHaveBeenCalledWith(
        mockPrismaService.workflowExecutionLog,
        expect.objectContaining({
          page: 3,
          limit: 20,
        }),
      );
    });
  });
});
