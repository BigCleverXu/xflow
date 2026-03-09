import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { WorkflowExecutionLogService } from './workflow-execution-log.service';
import {
  WorkflowExecutionLog,
  LogLevel,
  LogCategory,
} from './entities/workflow-execution-log.entity';
import { CreateWorkflowExecutionLogDto } from './dto/create-workflow-execution-log.dto';

describe('WorkflowExecutionLogService', () => {
  let service: WorkflowExecutionLogService;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    delete: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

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
    sequence: 1,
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

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WorkflowExecutionLogService,
        {
          provide: getRepositoryToken(WorkflowExecutionLog),
          useValue: mockRepository,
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
      mockRepository.create.mockReturnValue(mockLog);
      mockRepository.save.mockResolvedValue(mockLog);

      const result = await service.create(executionId, createDto);

      expect(mockRepository.create).toHaveBeenCalledWith({
        ...createDto,
        executionId,
        sequence: expect.any(Number),
        logTime: expect.any(String),
        category: expect.any(String),
        source: expect.any(String),
        tags: expect.any(Array),
      });
      expect(mockRepository.save).toHaveBeenCalledWith(mockLog);
      expect(result).toEqual(mockLog);
    });
  });

  describe('createBatch', () => {
    it('should create multiple logs successfully', async () => {
      const logs = [createDto, { ...createDto, message: 'Second log' }];
      const mockLogs = [
        { ...mockLog, id: 'log-1' },
        { ...mockLog, id: 'log-2', message: 'Second log' },
      ];

      mockRepository.create
        .mockReturnValueOnce(mockLogs[0])
        .mockReturnValueOnce(mockLogs[1]);

      const mockInsertQueryBuilder = {
        insert: jest.fn().mockReturnThis(),
        into: jest.fn().mockReturnThis(),
        values: jest.fn().mockReturnThis(),
        execute: jest.fn().mockResolvedValue({
          identifiers: [{ id: 'log-1' }, { id: 'log-2' }],
        }),
      };

      mockRepository.createQueryBuilder.mockReturnValue(mockInsertQueryBuilder);

      const result = await service.createBatch(executionId, logs);

      expect(mockRepository.create).toHaveBeenCalledTimes(2);
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('log-1');
      expect(result[1].id).toBe('log-2');
    });

    it('should handle empty batch', async () => {
      const result = await service.createBatch(executionId, []);

      expect(result).toEqual([]);
    });

    it('should create batch with high concurrency simulation', async () => {
      const largeBatch = Array.from({ length: 100 }, (_, i) => ({
        ...createDto,
        message: `Log message ${i}`,
      }));

      const mockLargeBatch = largeBatch.map((log, i) => ({
        ...mockLog,
        id: `log-${i}`,
        message: log.message,
      }));

      mockRepository.create.mockImplementation((log) => log);

      const mockInsertQueryBuilder = {
        insert: jest.fn().mockReturnThis(),
        into: jest.fn().mockReturnThis(),
        values: jest.fn().mockReturnThis(),
        execute: jest.fn().mockResolvedValue({
          identifiers: mockLargeBatch.map((log) => ({ id: log.id })),
        }),
      };

      mockRepository.createQueryBuilder.mockReturnValue(mockInsertQueryBuilder);

      const result = await service.createBatch(executionId, largeBatch);

      expect(mockRepository.create).toHaveBeenCalled();
      expect(result.length).toBe(100);
    });
  });

  describe('findByExecution', () => {
    const mockQueryBuilder = {
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      addOrderBy: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      getManyAndCount: jest.fn(),
    };

    it('should find logs by execution id with pagination', async () => {
      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);
      mockQueryBuilder.getManyAndCount.mockResolvedValue([[mockLog], 1]);

      const result = await service.findByExecution(executionId, {
        page: 1,
        limit: 10,
      });

      expect(mockQueryBuilder.where).toHaveBeenCalledWith(
        'log.executionId = :executionId',
        { executionId },
      );
      expect(mockQueryBuilder.orderBy).toHaveBeenCalledWith(
        'log.sequence',
        'ASC',
      );
      expect(mockQueryBuilder.addOrderBy).toHaveBeenCalledWith(
        'log.logTime',
        'ASC',
      );
      expect(mockQueryBuilder.skip).toHaveBeenCalledWith(0);
      expect(mockQueryBuilder.take).toHaveBeenCalledWith(10);
      expect(result).toEqual({
        data: [mockLog],
        total: 1,
        page: 1,
        limit: 10,
      });
    });

    it('should filter by logLevel when provided', async () => {
      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);
      mockQueryBuilder.getManyAndCount.mockResolvedValue([[mockLog], 1]);

      await service.findByExecution(executionId, {
        page: 1,
        limit: 10,
        logLevel: LogLevel.ERROR,
      });

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'log.logLevel = :logLevel',
        { logLevel: LogLevel.ERROR },
      );
    });

    it('should calculate correct offset for different pages', async () => {
      mockRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);
      mockQueryBuilder.getManyAndCount.mockResolvedValue([[], 0]);

      await service.findByExecution(executionId, { page: 3, limit: 20 });

      expect(mockQueryBuilder.skip).toHaveBeenCalledWith(40);
    });
  });

  describe('findOne', () => {
    it('should find a log by id', async () => {
      mockRepository.findOne.mockResolvedValue(mockLog);

      const result = await service.findOne(logId);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: logId },
      });
      expect(result).toEqual(mockLog);
    });

    it('should throw NotFoundException when log not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        'WorkflowExecutionLog with id "non-existent-id" not found',
      );
    });
  });

  describe('findByLevel', () => {
    it('should find logs by execution id and level', async () => {
      const errorLogs = [{ ...mockLog, logLevel: LogLevel.ERROR }];
      mockRepository.find.mockResolvedValue(errorLogs);

      const result = await service.findByLevel(executionId, LogLevel.ERROR);

      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { executionId, logLevel: LogLevel.ERROR },
        order: { logTime: 'DESC' },
      });
      expect(result).toEqual(errorLogs);
    });

    it('should return empty array when no logs found', async () => {
      mockRepository.find.mockResolvedValue([]);

      const result = await service.findByLevel(executionId, LogLevel.FATAL);

      expect(result).toEqual([]);
    });
  });

  describe('findByNode', () => {
    it('should find logs by execution id and node id', async () => {
      const nodeLogs = [mockLog];
      mockRepository.find.mockResolvedValue(nodeLogs);

      const result = await service.findByNode(executionId, 'node-1');

      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { executionId, nodeId: 'node-1' },
        order: { logTime: 'DESC' },
      });
      expect(result).toEqual(nodeLogs);
    });

    it('should return empty array when no logs found for node', async () => {
      mockRepository.find.mockResolvedValue([]);

      const result = await service.findByNode(executionId, 'non-existent-node');

      expect(result).toEqual([]);
    });
  });

  describe('removeByExecution', () => {
    it('should delete all logs for an execution', async () => {
      mockRepository.delete.mockResolvedValue({ affected: 5 });

      const result = await service.removeByExecution(executionId);

      expect(mockRepository.delete).toHaveBeenCalledWith({ executionId });
      expect(result).toEqual({ deleted: 5 });
    });

    it('should return 0 when no logs deleted', async () => {
      mockRepository.delete.mockResolvedValue({ affected: 0 });

      const result = await service.removeByExecution('non-existent-execution');

      expect(result).toEqual({ deleted: 0 });
    });

    it('should handle null affected value', async () => {
      mockRepository.delete.mockResolvedValue({ affected: null });

      const result = await service.removeByExecution(executionId);

      expect(result).toEqual({ deleted: 0 });
    });
  });
});
